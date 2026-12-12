# Cetus AI: сайт услуг по внедрению локального ИИ

Статический сайт (HTML/CSS/JS без сборки), публикуется через GitHub Pages.

- `index.html`, `styles.css`, `app.js`: сайт (услуги, тарифы, калькулятор, заявка)
- `assets/`: изображения
- `docs/models-and-hardware.md`: справочник open-weight LLM и оборудования (декабрь 2026)

## Как поменять контакты

Откройте `app.js` и замените значения в объекте `CONFIG` (Telegram, WhatsApp, телефон, почта).
Чтобы заявки приходили автоматически, создайте форму на Formspree (или свой backend) и вставьте адрес в `FORM_ENDPOINT`.

## Локальный просмотр

```
python -m http.server 8765
```
и откройте http://localhost:8765

## Языки (RU / EN / UZ)

Русская `index.html` — единственная страница, которую правят руками. Английская и узбекская собираются из неё:

```
python tools/i18n.py extract   # собрать все русские строки в i18n/strings.json
python tools/i18n.py build     # en/index.html, uz/index.html, i18n/en.js, i18n/uz.js
```

Переводы лежат в `i18n/en.json` и `i18n/uz.json` (русский текст → перевод). Если строки нет в словаре, `build` остановится и покажет, что перевести.
