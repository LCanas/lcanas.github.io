# lianecanas.com

Plain HTML and CSS. There is nothing to install or build: GitHub Pages serves these files as they are.

## Put it online

1. On GitHub, signed in as LCanas, create a **public** repository named `lcanas.github.io`.
2. Choose **Add file > Upload files**, drag in everything **inside** this folder (including `assets`), not the folder itself, and commit. `index.html` must sit at the top level of the repository.
3. Open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`.
4. After a few minutes, check the site at `https://lcanas.github.io`. The current Google site is not affected.

## Move the domain (only when you are happy with the new site)

1. In **Settings > Pages > Custom domain**, enter `www.lianecanas.com` and save.
2. In Squarespace, open the DNS settings of the domain. Replace the `www` CNAME that points to Google with `lcanas.github.io`.
3. For the address without `www`, use the A records in GitHub's guide: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site
4. Leave MX and TXT records alone.
5. When GitHub allows it, tick **Enforce HTTPS**.

## Edit it

| To change | Open |
| --- | --- |
| Text on a page | The `.html` file with that page's name |
| Colours and fonts | The top of `assets/style.css` |
| A figure | Replace the file in `assets/img`, keeping its name |
| The menu or footer | Every `.html` file, as each has its own copy |

On GitHub, open a file and press the pencil to edit it in the browser.

## Add GIFs, videos and the XNAT app

- **Figures:** upload an image or GIF to `assets/img`, then change its name in the page.
- **Video:** MP4 files are smaller and smoother than GIFs. Put them in `assets/video` and copy the `<video>` line from the comment in `student-projects.html`.
- **XNAT Brain QC:** when the version for sharing is ready, create a public repository named `xnat-brain-qc`, open **Releases > Draft a new release**, attach `XNAT_QC.exe` and `XNAT_BRAIN_QC.dmg` and publish. Then change the "Request a copy" link in `software.html` to the release page. Do not upload the app to this website repository: GitHub blocks files over 100 MiB there.

## To finish

To add a CV, upload it as `assets/liane-canas-cv.pdf` and link to it in the footer of each page.
