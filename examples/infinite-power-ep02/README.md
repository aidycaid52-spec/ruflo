# The Weakest Boy Had Infinite Power, часть 2

Вертикальный аниме-ролик для YouTube Shorts: 59 секунд, 1080×1920, 60 кадров/с. Готовый файл: `Infinite_Power_EP02.mp4`.

Главный герой, S-ранг, студенты и арена — те же самые модели, что в первой серии. Этот проект хранит только новое, а остальное берёт из соседней папки `../infinite-power-ep01`, поэтому держите обе папки рядом.

## Сцены

| Время | Файл | Что происходит |
|---|---|---|
| 0–5 | `src/ep2/e1_descent.js` | Сбой панели, красное небо, чёрный портал, время замирает |
| 5–12 | `src/ep2/e2_entity.js` | Спуск бога, сканирование, отражение героя в маске |
| 12–20 | `src/ep2/e3_erased.js` | Фиолетовый рывок, щелчок, ABILITY DELETED |
| 20–28 | `src/ep2/e4_defeat.js` | Бросок в стену, воспоминания из первой части |
| 28–37 | `src/ep2/e5_adaptation.js` | Absolute Adaptation, белые глаза |
| 37–45 | `src/ep2/e6_fear.js` | Щелчки не действуют, «My turn.» |
| 45–51 | `src/ep2/e7_punch.js` | Удар, маска разлетается |
| 51–59 | `src/ep2/e8_truth.js` | Будущий герой, TIMELINE COLLAPSE, TO BE CONTINUED |

Бог, маска, стена и кольца энергии: `src/ep2/god.js`. Субтитры и панели: `src/ep2/ui2.js`. Реплики и время каждого слова: `timeline.json`.

## Сборка

Нужны Node.js с Playwright, Python 3 с numpy и scipy, FFmpeg. Библиотека three.js ставится в папке первой серии:

```bash
npm --prefix ../infinite-power-ep01 install
```

```bash
npm run build
```

Предпросмотр в браузере:

```bash
npm run preview
```

## Звук

Музыка и эффекты синтезируются в `audio/mix.py`, сторонних записей в них нет. Голоса сделаны через Microsoft Edge TTS (`tools/voices.py`). Это бесплатный голос браузера Edge, и отдельной лицензии на коммерческое использование у него нет: перед монетизацией замените файлы `assets/audio/line_XX.mp3` голосами с подходящей лицензией и обновите `src` и `words` в `timeline.json`.

## Для публикации

**Название:** A God Tried to Erase His Infinite Power… | Part 2

**Описание:** He reached infinite rank, so a god came down to delete him. But nobody knew about his second ability. #AnimeShorts #InfinitePower #FRank #AnimeStory #Overpowered #AnimeSeries #Shorts
