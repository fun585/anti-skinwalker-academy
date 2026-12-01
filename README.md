# Anti-Skinwalker Academy

The website of the (fictional) Anti-Skinwalker Academy, est. 1579 B.C.
A static, single-page site hosted on GitHub Pages. No build step.

## What's on the page

- A sunny front page with a picture of the academy (made with Canva's AI image generator) and butterflies cut from that picture
- A sunset: as you scroll, the same street turns to dusk, then night, the windows light up one by one and the stars come out
- The Academy banner (Alert · Skeptical · Alive), hanging in a candlelit hall
- Field Guide: the specimens, viewed by flashlight (your cursor), and the one caught on campus
- Mission statement and about section
- Courses with Required / Elective filters
- Student activities
- Bell schedule that highlights the current period using the visitor's clock
- Code of Conduct
- Graduation requirements
- Countdown to the next Monthly Public Skinwalker Execution (timed to the full moon)
- Enrollment screening quiz (runs in the browser; nothing is sent anywhere)

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page content |
| `styles.css` | Styles |
| `script.js` | Butterflies, sunset, flashlight, eyes in the margins, schedule, countdown, quiz |
| `assets/academy-*.webp` | The academy by day, at dusk and at night, and its lit windows |
| `assets/logo.webp` | School logo |
| `assets/banner.webp` | The Academy banner |
| `assets/specimen-*.webp` | Field Guide specimens |
| `assets/caught-specimen-06.mp4` | The specimen caught on campus (video, no sound; click to play) |
| `404.html` | Not-found page |

## Run locally

Open `index.html` in a browser, or serve the folder:

```sh
python -m http.server 8000
```

This is a work of fiction.
