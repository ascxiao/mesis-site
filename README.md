# Mesis website

The landing page for [Mesis](https://github.com/ascxiao/mesis), live at **[mesis-beta.vercel.app](https://mesis-beta.vercel.app)**. The app itself is in [ascxiao/mesis](https://github.com/ascxiao/mesis).

Next.js, deployed on Vercel from `main`. `npm install`, then `npm run dev`.

- `app/page.jsx`: the page. The version number and the download links come from the newest GitHub release of the app.
- `app/studio.jsx`: the 3D tee you can turn and put your own art on (three.js).
- `app/download/[os]/route.js`: `/download/win`, `/download/mac-arm` and `/download/mac-intel` redirect to the installer in the newest release.
- `public/`: the 3D model and the pictures, all exported from Mesis.

## License

The code is under the [GNU Affero General Public License](LICENSE), version 3 or later, like the app.

The designs shown in the pictures and on the 3D model (the sprout drawing, Overcast, Curio's Pages, Waeland Studios, Pikoyball, Transcendence and Alyansa) are by kaluroos and are not covered by the license: all rights reserved, and they may not be reused.
