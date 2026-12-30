# The Weakest Boy Had Infinite Power: EP01

Анимационный YouTube Short: 1080×1920, 30 FPS, 58 секунд. Готовый файл: `Infinite_Power_EP01.mp4`.

## Запуск

Нужны Node 20+, Python 3.10+, FFmpeg и Playwright с Chromium. Видеокарта не обязательна.

```bash
npm install
npm install --no-save playwright && npx playwright install chromium
pip install numpy scipy
```

| Команда | Что делает |
|---|---|
| `npm run preview` | Просмотр в браузере с перемоткой |
| `npm run stills` | Контрольные кадры в `out/stills` |
| `npm run render -- --jobs 4` | Все 1740 кадров в `out/frames` (около 10 минут на 4 ядрах) |
| `npm run render -- --jobs 4 --resume` | Дорендерить недостающие кадры |
| `npm run audio` | Собрать звук в `assets/audio/final_mix.wav` |
| `npm run mux` | Собрать MP4 |
| `npm run build` | Рендер, звук и MP4 подряд |

Черновик: `npm run render -- --scale 0.25 --out out/draft`. Фрагмент: `--from 26 --to 39`.

## Где что менять

| Что | Где |
|---|---|
| Сцены, камера, движения | `src/scenes/s1_hook.js` … `s7_portal.js` |
| Позы и выражения лиц | `src/scenes/poses.js` |
| Внешность персонажей | `src/chars/cast.js` |
| Скелет, тело, лицо, волосы | `src/chars/` |
| Арена, трибуны, измеритель | `src/world/` |
| Энергия, пыль, обломки, портал | `src/fx/fx.js` |
| Субтитры и время реплик | `timeline.json` (`*` перед словом делает его золотым) |
| Вид субтитров и панелей | `src/ui.js` |
| Музыка, эффекты, баланс | `audio/mix.py` |

Каждый кадр зависит только от времени `t`, поэтому любой фрагмент можно перерендерить отдельно.

## Права

Модели, анимация, музыка и эффекты созданы кодом этого проекта. Шрифты Anton и Orbitron: лицензия SIL OFL.
Голоса (`assets/audio/*_raw.mp3`) сгенерированы в ElevenLabs на бесплатном тарифе. Перед монетизацией
проверьте условия тарифа и при необходимости сгенерируйте реплики заново на платном, сохранив тайминг.
