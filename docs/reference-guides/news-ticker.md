# News Ticker Block Reference

`gslider-blocks/news-ticker` shows the latest posts as breaking-news headlines: a label such as "Breaking News", then one headline at a time on a single line, each linking to its post, with an optional date. It changes headline with a slide or a fade and has previous / next buttons and a play/pause button.

The block is dynamic: `save` returns `null` and `render.php` calls `NewsTickerRenderer::render()`.

## 1. Files

| File | Responsibility |
| :--- | :--- |
| `src/blocks/news-ticker/attributes.ts` | Label, headline, date and playback attributes, the shared query attributes and the Post Carousel global (layout, background, border) attributes |
| `src/blocks/news-ticker/edit.tsx` | Canvas: the same markup as PHP, posts from `usePostQuery()` |
| `src/blocks/news-ticker/tickerSettings.ts` | Swiper settings; mirrors `NewsTickerRenderer::build_settings()` |
| `src/blocks/news-ticker/ticker.ts` | Starts a ticker (Swiper, buttons, play/pause, focus hold, reduced motion); used by `view.ts` and `edit.tsx` |
| `src/blocks/news-ticker/styling.ts` | Block CSS (`blockStyle`) |
| `includes/Blocks/NewsTicker/NewsTickerRenderer.php` | Front-end markup and settings |
| `includes/Query/PostQueryBuilder.php` | The post query, shared with the Post Carousel |

## 2. Markup

```html
<div class="gslider-news-ticker-wrapper {blockId} is-effect-{slide|fade} is-style-{step|marquee|vertical|typewriter}" data-ticker-settings="{…}">
  <div class="gslider-news-ticker-label"><span class="gslider-news-ticker-label-text">Breaking News</span></div>
  <div class="gslider-news-ticker-track swiper" role="region" aria-label="Breaking News">
    <div class="swiper-wrapper">
      <div class="swiper-slide gslider-news-ticker-item">
        <a class="gslider-news-ticker-link" href="…">Headline</a> <time class="gslider-news-ticker-date" datetime="…">Date</time>
      </div>
    </div>
  </div>
  <div class="gslider-news-ticker-controls">prev · play/pause · next</div>
</div>
```

No matching post renders nothing. One headline does not move: no autoplay, no loop and no buttons.

## 3. Behaviour

- **Styles:** `tickerStyle` is `step` (default: one headline at a time), `marquee`, `vertical` or `typewriter`; anything else steps.
  - `step` changes headline with `tickerEffect`: `slide` (default) or `fade`; anything else slides. Fade cross-fades and hides the other headlines.
  - `marquee` runs every headline as one continuous line. It uses a CSS animation, not Swiper: `ticker.ts` appends a copy of the headlines (hidden from assistive technology and the keyboard) and moves the line by the width of one set at `marqueeSpeed` pixels per second (10–400 per device, default 60). Hovering (unless `pauseOnHover` is off), keyboard focus on a headline and the play/pause button stop it. It has no previous / next buttons and always has the play/pause button when it is on.
  - `vertical` rolls the headlines up (Swiper `direction: 'vertical'`, always sliding); the buttons point up and down.
  - `typewriter` types each headline at `typeSpeed` milliseconds a letter (10–300 per device, default 50), holds it for the delay, then types the next. It runs on `ticker.ts`, not Swiper. The letters go into `.gslider-news-ticker-typed` (`aria-hidden`); the full title stays in `.gslider-news-ticker-full`, visually hidden, and names the link, so screen readers get the whole headline and the link works while it is typed. The track is a polite live region only while paused, so a headline chosen with the buttons is announced once. Pausing stops the typing and shows the whole headline; hovering (unless `pauseOnHover` is off) and keyboard focus hold it. Under reduced motion it starts paused with whole headlines.
- **Autoplay:** on by default, 4 s delay (1–30 s per device), speed 600 ms (0–5 s per device), pauses on hover unless `pauseOnHover` is off.
- **Pausing (WCAG 2.2.2):** the play/pause button stops the ticker until it is pressed again. Keyboard focus on a headline holds it while the focus stays. Under `prefers-reduced-motion` the ticker starts paused and changes without animation.
- **Keyboard:** only the headline in view can take focus; the buttons are native buttons.
- **Narrow tickers:** below 480px the headline moves to a row of its own under the label and buttons. A headline area under 480px wide (a ticker in a normal content column, or any phone) drops the date, so the headline keeps the room. Every headline link carries the full title as `title`, shown on hover when the line cuts it short.
- **Right-to-left pages:** the label stays at the start and the button chevrons point the other way.

## 4. REST

`BlockParser::normalize_news_ticker()` runs the same query and returns `id`, `title`, `link` and `date` per headline; `swiperConfig` comes from `NewsTickerRenderer::build_settings()`. Attribute defaults are in `includes/RestApi/defaults/news-ticker.php` (`npm run defaults:generate`).
