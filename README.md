# INWLY.github.io

The source code of INWLY's personal website.

### [Click here to enter](https://INWLY.github.io)

## 🙋‍♂️ About Me
Hi, I am INWLY, my name is Wentao Ruan (阮文涛).

I am a Ph.D. student at the *IIP-HCI Lab (Anhui University Laboratory of Intelligent Information and Human-Computer Interaction)*, **Anhui University**. My research focuses on brain-computer interfaces and EEG signal processing, especially decoding EEG signals in text space. My earlier research focused on ancient Chinese character image restoration.

## 🗂 Structure

| Path | Purpose |
| --- | --- |
| `index.html` | Homepage |
| `blog.html` | Post list at `/blog/` |
| `_posts/` | Blog posts (Markdown, layout and language set by `_config.yml` defaults) |
| `_data/publications.yml` | Publications shown on the homepage |
| `_data/photo_wall.yml` | Photo wall; images live in `img/photo-wall/` as `name.webp` + `name-preview.webp` |
| `_layouts/academic.html` | Shared page shell; `_layouts/post.html` wraps posts |
| `css/academic.css` | All site styles |
| `js/` | Homepage interactions and motion |

CSS/JS URLs carry the build timestamp, so every deploy busts browser caches automatically.

## 💻 Local preview

```sh
bundle config set --local path vendor/bundle
bundle install
bundle exec jekyll serve
```

The `github-pages` gem matches the Jekyll version used by the deploy workflow (Ruby 3.x required).

## 📎 Acknowledgments
Originally forked from [BY Blog](https://github.com/qiubaiying/qiubaiying.github.io), based on [Hux Blog](https://github.com/Huxpro/huxpro.github.io). Powered by Jekyll and GitHub Pages.

## 📜 License

Code released under the MIT License. See [LICENSE](https://github.com/INWLY/INWLY.github.io/blob/master/LICENSE) for more details.
