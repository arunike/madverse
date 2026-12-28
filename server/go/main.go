// Command world hosts one ephemeral public campus. Run one replica per world.
package main

import (
	"bytes"
	"log"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/gorilla/websocket"
)

const path = "/api/world/v1"

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "3000"
	}
	limit := 1024
	if s := os.Getenv("MAX_PLAYERS"); s != "" {
		n, err := strconv.Atoi(s)
		if err != nil || n < 1 {
			log.Fatal("MAX_PLAYERS must be a positive integer")
		}
		limit = n
	}
	w := &world{players: make(map[*player]struct{})}
	server := &http.Server{
		Addr:              ":" + port,
		Handler:           w.handler(limit, os.Getenv("ALLOWED_ORIGINS")),
		ReadHeaderTimeout: 5 * time.Second,
		IdleTimeout:       15 * time.Second,
		MaxHeaderBytes:    8192,
	}
	go func() {
		t := time.NewTicker(tick)
		for now := range t.C {
			w.broadcast(now)
		}
	}()
	log.Printf("world listening on %s, capacity %d", server.Addr, limit)
	log.Fatal(server.ListenAndServe())
}

func (w *world) handler(limit int, origins string) http.Handler {
	allowed := make(map[string]bool)
	for origin := range strings.SplitSeq(origins, ",") {
		if origin = strings.TrimSpace(origin); origin != "" {
			allowed[origin] = true
		}
	}
	upgrader := websocket.Upgrader{
		ReadBufferSize: 512, WriteBufferSize: 1024, HandshakeTimeout: 5 * time.Second,
		CheckOrigin: func(r *http.Request) bool {
			origin := r.Header.Get("Origin")
			if len(allowed) > 0 {
				return allowed[origin]
			}
			return origin == "http://"+r.Host || origin == "https://"+r.Host
		},
	}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(rw http.ResponseWriter, r *http.Request) {
		rw.Header().Set("Cache-Control", "no-store")
		rw.Header().Set("Vary", "Origin")
		if upgrader.CheckOrigin(r) {
			rw.Header().Set("Access-Control-Allow-Origin", r.Header.Get("Origin"))
		}
		rw.WriteHeader(http.StatusNoContent)
	})
	mux.HandleFunc("GET "+path, func(rw http.ResponseWriter, r *http.Request) {
		conn, err := upgrader.Upgrade(rw, r, nil)
		if err != nil {
			return
		}
		defer conn.Close()

		p := w.join(limit)
		if p == nil {
			conn.WriteControl(websocket.CloseMessage, websocket.FormatCloseMessage(websocket.CloseTryAgainLater, "world full"), time.Now().Add(time.Second))
			return
		}
		defer w.leave(p)
		done := make(chan struct{})
		defer close(done)
		go writeLoop(conn, p, done)
		w.readLoop(conn, p)
	})
	return mux
}

func writeLoop(conn *websocket.Conn, p *player, done <-chan struct{}) {
	defer conn.Close()
	// Enable chat only after the initial snapshot. Give a pending movement
	// update priority over any backlog of messages.
	var chat <-chan []byte
	for {
		var message []byte
		select {
		case message = <-p.out:
		default:
			select {
			case <-done:
				return
			case message = <-p.out:
			case message = <-chat:
			}
		}
		chat = p.chat
		conn.SetWriteDeadline(time.Now().Add(3 * time.Second))
		if conn.WriteMessage(websocket.TextMessage, message) != nil {
			return
		}
	}
}

func (w *world) readLoop(conn *websocket.Conn, p *player) {
	conn.SetReadLimit(1024)
	window := time.Now()
	conn.SetReadDeadline(window.Add(10 * time.Second))
	count := 0
	for {
		kind, data, err := conn.ReadMessage()
		if err != nil || kind != websocket.TextMessage {
			return
		}
		now := time.Now()
		if now.Sub(window) >= time.Second {
			window, count = now, 0
		}
		count++
		if count > 24 {
			return
		}
		if bytes.HasPrefix(bytes.TrimSpace(data), []byte("{")) {
			w.chat(p, data, now)
			continue
		}
		if len(data) > 210 {
			conn.WriteControl(websocket.CloseMessage, websocket.FormatCloseMessage(websocket.CloseMessageTooBig, "movement frame too large"), now.Add(time.Second))
			return
		}
		frame, err := decode(data)
		if err != nil {
			return
		}
		if w.move(p, frame) {
			conn.SetReadDeadline(now.Add(30 * time.Second))
		}
	}
}
