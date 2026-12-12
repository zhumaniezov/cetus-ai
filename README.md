# Sirdosh AI: сайт услуг по внедрению локального ИИ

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
