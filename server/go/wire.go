package main

import (
	"bytes"
	"encoding/json"
	"errors"
)

var errFrame = errors.New("invalid movement frame")

// Match validSample in src/room-wire.js. In the public world the direct
// connection flag must stay zero. Only private rooms use WebRTC.
var poseBounds = [13][2]int{
	{1, 2147483647}, {-358400, 179200}, {-179200, 128000}, {-400, 22000},
	{0, 3599}, {0, 5}, {-3500, 3500}, {-3500, 3500}, {0, 31}, {0, 255},
	{0, 1}, {0, 0}, {0, 2},
}
var activityBounds = [3][][2]int{
	nil,
	{{-155, 155}, {-38, 38}, {-100, 100}, {0, 100}, {-100, 100}},         // sailing
	{{-9500, 9500}, {-9500, 9500}, {-4500, 5000}, {-180, 180}, {0, 100}}, // fishing
}

func inBounds(values []int, bounds [][2]int) bool {
	for i, b := range bounds {
		if values[i] < b[0] || values[i] > b[1] {
			return false
		}
	}
	return true
}

func decode(data []byte) ([]int, error) {
	// encoding/json silently accepts null for an integer and discards
	// trailing array elements when decoding into a fixed-size array.
	n := bytes.Count(data, []byte(",")) + 1
	if (n != 13 && n != 18) || bytes.Contains(data, []byte("null")) {
		return nil, errFrame
	}
	var v [18]int
	if json.Unmarshal(data, &v) != nil || !inBounds(v[:], poseBounds[:]) {
		return nil, errFrame
	}
	mode, activity := v[5], v[12]
	if (activity == 1 && mode != 4) || (activity == 2 && mode != 0 && mode != 3) {
		return nil, errFrame
	}
	extra := activityBounds[activity]
	if n != 13+len(extra) || !inBounds(v[13:], extra) {
		return nil, errFrame
	}
	return v[:n], nil
}
