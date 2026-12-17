# EDREA Magazine

Minimal shop for EDREA Magazine. The homepage is the five Issue 006 covers. Hovering a cover opens that copy; the cover row on the issue page switches between them.

Copy, prices, and the archive come from [edreamagazine.com](https://www.edreamagazine.com). Issue 006 covers are the print files for Trailblazers. Type is set with two variables at the top of `public/css/site.css` so it can be swapped without touching the layout.

```bash
cd public
python3 -m http.server 4765 --bind 127.0.0.1
```
