package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/gorilla/websocket"
)

func pose(seq, x, z, interior int) []int {
	return []int{seq, x, z, 0, 0, 0, 0, 0, interior, 0, 0, 0, 0}
}

func poseAtHeight(seq, x, z, y, interior int) []int {
	frame := pose(seq, x, z, interior)
	frame[3] = y
	return frame
}

func checkView(t *testing.T, p *player, total int, peers ...*player) {
	t.Helper()
	select {
	case b := <-p.out:
		var got struct {
			Self, Online int
			Nearby       []json.RawMessage
		}
		if json.Unmarshal(b, &got) != nil || got.Self != p.id || got.Online != total || got.Nearby == nil || len(got.Nearby) != len(peers) {
			t.Fatalf("unexpected snapshot %s", b)
		}
		for i, q := range peers {
			if !slices.Equal(got.Nearby[i], q.row) {
				t.Fatalf("want peer %s at index %d, got %s", q.row, i, b)
			}
		}
	default:
		t.Fatal("missing snapshot")
	}
}

func TestView(t *testing.T) {
	w := &world{players: make(map[*player]struct{})}
	now := time.Now()
	place := func(x, z, interior int) *player {
		p := w.join(16)
		w.move(p, pose(1, x, z, interior))
		return p
	}
	a := place(-100, 50, 0)
	b := place(-100+radius, 50, 0)
	c := place(-100, 51, 1)
	place(-100-radius, 51, 0)
	place(120000, -100000, 0)
	w.join(16) // no valid frame yet
	w.broadcast(now)
	checkView(t, a, 5, b)
	checkView(t, c, 5)
	w.move(b, pose(1, 120000, 0, 0))
	w.broadcast(now.Add(tick))
	if b.x != radius-100 || len(a.out) != 0 {
		t.Fatal("stale frame changed view")
	}
	w.broadcast(now.Add(5 * time.Second))
	checkView(t, c, 5)
	checkView(t, a, 5, b)
	w.move(b, pose(2, -100, 0, 1))
	w.broadcast(now.Add(6 * time.Second))
	checkView(t, a, 5)
	checkView(t, c, 5, b)
	w.leave(b)
	w.broadcast(now.Add(7 * time.Second))
	checkView(t, c, 4)
}

func TestGroupOfTwenty(t *testing.T) {
	w := &world{players: make(map[*player]struct{})}
	var group []*player
	for i := range 20 {
		p := w.join(20)
		w.move(p, pose(1, 100*i, 0, 0))
		group = append(group, p)
	}
	w.broadcast(time.Now())
	for _, p := range group {
		var others []*player
		for _, q := range group {
			if q != p {
				others = append(others, q)
			}
		}
		// Stable ties in join order.
		slices.SortStableFunc(others, func(a, b *player) int {
			return (a.x-p.x)*(a.x-p.x) - (b.x-p.x)*(b.x-p.x)
		})
		checkView(t, p, 20, others...)
	}
}

func TestCrowd(t *testing.T) {
	w := &world{players: make(map[*player]struct{})}
	const total = 103
	p := w.join(total)
	w.move(p, pose(1, 0, 0, 0))
	var peers []*player
	for i := range 101 {
		q := w.join(total)
		w.move(q, pose(1, (i+1)*100, 0, 0))
		peers = append(peers, q)
	}
	// Players exactly at spawn overlap the camera and rank after visible walkers.
	w.move(w.join(total), pose(1, 0, 0, 0))
	now := time.Now()
	w.broadcast(now)
	// Leave the first snapshot queued while the 101st walker moves closer.
	w.move(peers[100], pose(2, 150, 0, 0))
	w.broadcast(now.Add(tick))
	checkView(t, p, total, peers[:100]...)
	w.broadcast(now.Add(2 * tick))
	expected := append([]*player{peers[0], peers[100]}, peers[1:99]...)
	checkView(t, p, total, expected...)
}

func TestAdjacentDiagonal(t *testing.T) {
	// Two walkable positions in diagonally adjacent cells, 495 m apart.
	// Their squared distance in centimetres is 2,450,000,000 (> MaxInt32).
	w := &world{players: make(map[*player]struct{})}
	p, q := w.join(2), w.join(2)
	w.move(p, pose(1, -117900, 5800, 0))
	w.move(q, pose(1, -82900, 40800, 0))
	w.broadcast(time.Now())
	checkView(t, p, 2)
	checkView(t, q, 2)
}

func TestRedGymCrowd(t *testing.T) {
	w := &world{players: make(map[*player]struct{})}
	place := func(x, z, y int) *player {
		p := w.join(nearbyLimit + 2)
		w.move(p, poseAtHeight(1, x, z, y, 3))
		return p
	}
	// The entrance passage runs directly beneath the Art Gallery.
	p := place(12534, 9728, 760)
	lower := make([]*player, nearbyLimit)
	for i := len(lower) - 1; i >= 0; i-- {
		lower[i] = place(12535+i, 9628-6*i, 286)
	}
	upper := place(12548, 8810, 760)
	now := time.Now()
	w.broadcast(now)
	checkView(t, p, nearbyLimit+2, append([]*player{upper}, lower[:nearbyLimit-1]...)...)

	// Switching levels at the same x/z must recompute the order.
	w.move(p, poseAtHeight(2, 12534, 9728, 286, 3))
	w.broadcast(now.Add(tick))
	checkView(t, p, nearbyLimit+2, lower...)
}

func TestLevelPriority(t *testing.T) {
	for _, tc := range []struct {
		name                   string
		room, observerY, nearY int
		visible                bool
	}{
		{"outside slope", 0, 100, 800, true},
		{"single floor", 1, 426, 426, true},
		{"stair landing from below", 3, 286, 523, true},
		{"stair landing from above", 3, 760, 523, true},
		{"inside gap", 3, 286, 739, true},
		{"at gap", 3, 286, 740, false},
		{"reverse gap", 3, 760, 306, false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			w := &world{players: make(map[*player]struct{})}
			p, near, far := w.join(3), w.join(3), w.join(3)
			w.move(p, poseAtHeight(1, 12500, 9700, tc.observerY, tc.room))
			w.move(near, poseAtHeight(1, 12600, 9700, tc.nearY, tc.room))
			w.move(far, poseAtHeight(1, 12700, 9700, tc.observerY, tc.room))
			w.broadcast(time.Now())
			if tc.visible {
				checkView(t, p, 3, near, far)
			} else {
				checkView(t, p, 3, far, near)
			}
		})
	}
}

func TestHealthOrigins(t *testing.T) {
	const origins = "https://example.com, https://game.example"
	for _, tc := range []struct {
		allowed, origin string
		expose          bool
	}{
		{"", "http://world.example", true},
		{"", "https://world.example", true},
		{"", "https://game.example", false},
		{origins, "https://game.example", true},
		{origins, "https://game.example.invalid", false},
		{origins, "https://world.example", false},
		{origins, "", false},
	} {
		req := httptest.NewRequest(http.MethodGet, "https://world.example/healthz", nil)
		if tc.origin != "" {
			req.Header.Set("Origin", tc.origin)
		}
		res := httptest.NewRecorder()
		new(world).handler(2, tc.allowed).ServeHTTP(res, req)
		h := res.Header()
		if res.Code != http.StatusNoContent || h.Get("Cache-Control") != "no-store" || h.Get("Vary") != "Origin" {
			t.Errorf("unexpected health response for %+v: %d %v", tc, res.Code, h)
		}
		var want []string
		if tc.expose {
			want = []string{tc.origin}
		}
		if !slices.Equal(h.Values("Access-Control-Allow-Origin"), want) {
			t.Errorf("unexpected CORS headers for %+v: %v", tc, h)
		}
	}
}

func TestSockets(t *testing.T) {
	w := &world{players: make(map[*player]struct{})}
	s := httptest.NewServer(w.handler(2, "https://example.com, https://game.example"))
	defer s.Close()
	dial := func(origin string) *websocket.Conn {
		t.Helper()
		c, r, err := websocket.DefaultDialer.Dial("ws"+strings.TrimPrefix(s.URL, "http")+path, http.Header{"Origin": {origin}})
		if origin != "https://game.example" {
			if err == nil || r == nil || r.StatusCode != http.StatusForbidden {
				t.Fatalf("did not reject origin %q", origin)
			}
			return nil
		}
		if err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() { c.Close() })
		c.SetReadDeadline(time.Now().Add(3 * time.Second))
		return c
	}
	dial("")
	dial("https://game.example.invalid")
	a := dial("https://game.example")
	if err := a.WriteJSON(pose(1, 0, 0, 0)); err != nil {
		t.Fatal(err)
	}
	// Exercise the real read/write loops, including admission and cleanup.
	wait := func(count int) {
		t.Helper()
		until := time.Now().Add(2 * time.Second)
		for time.Now().Before(until) {
			w.mu.Lock()
			n := 0
			for p := range w.players {
				if p.seq > 0 {
					n++
				}
			}
			w.mu.Unlock()
			if n == count {
				return
			}
			time.Sleep(time.Millisecond)
		}
		t.Fatalf("timed out waiting for %d players", count)
	}
	wait(1)
	b := dial("https://game.example")
	if err := b.WriteJSON(pose(1, 0, 0, 1)); err != nil {
		t.Fatal(err)
	}
	wait(2)
	// A world message spans interiors, with the server's identity and no
	// need for the two players to appear in each other's movement snapshots.
	say := func(data string) {
		t.Helper()
		if err := a.WriteMessage(websocket.TextMessage, []byte(data)); err != nil {
			t.Fatal(err)
		}
	}
	text := strings.Repeat("🌊", 160)
	say(`{"chat":"  ` + text + `  "}`)
	w.broadcast(time.Now())
	for _, c := range []*websocket.Conn{a, b} {
		var view struct {
			Online int
			Nearby []json.RawMessage
		}
		if err := c.ReadJSON(&view); err != nil || view.Online != 2 || len(view.Nearby) != 0 {
			t.Fatalf("missing first snapshot: %+v, %v", view, err)
		}
		var event struct {
			From int
			Chat string
		}
		if err := c.ReadJSON(&event); err != nil || event.From != 1 || event.Chat != text {
			t.Fatalf("unexpected chat: %+v, %v", event, err)
		}
	}
	say(`{"chat":"again"}`)
	say(`{"chat":"spoof","from":2}`)
	for _, want := range []string{"rate", "invalid"} {
		var reply struct{ ChatError string }
		if err := a.ReadJSON(&reply); err != nil || reply.ChatError != want {
			t.Fatalf("expected %s, got %+v, %v", want, reply, err)
		}
	}
	full := dial("https://game.example")
	if _, _, err := full.ReadMessage(); !websocket.IsCloseError(err, websocket.CloseTryAgainLater) {
		t.Fatalf("expected full, got %v", err)
	}
	if err := a.WriteMessage(websocket.TextMessage, make([]byte, 211)); err != nil {
		t.Fatal(err)
	}
	if _, _, err := a.ReadMessage(); !websocket.IsCloseError(err, websocket.CloseMessageTooBig) {
		t.Fatalf("expected size limit, got %v", err)
	}
	wait(1)
	w.broadcast(time.Now())
	var after struct{ Online int }
	if err := b.ReadJSON(&after); err != nil || after.Online != 1 {
		t.Fatalf("private errors leaked or failed cleanup: %+v, %v", after, err)
	}
	if err := b.WriteMessage(websocket.TextMessage, []byte("{"+strings.Repeat(" ", 1024))); err != nil {
		t.Fatal(err)
	}
	if _, _, err := b.ReadMessage(); !websocket.IsCloseError(err, websocket.CloseMessageTooBig) {
		t.Fatalf("expected chat size limit, got %v", err)
	}
	wait(0)
}
