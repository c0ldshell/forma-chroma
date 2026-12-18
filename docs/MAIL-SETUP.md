# Настройка реальной отправки почты (SMTP / SPF / DKIM) — forma

Режим почты полностью независим от демонстрационного режима оформления (`FORMA_ORDER_MODE=demo`). Даже при тестовом оформлении заказа письма отправляются через реальный серверный SMTP-транспорт с TLS.

## 1. Переменные окружения (`.env.local`)

Скопируйте `.env.example` в `.env.local` и заполните параметры вашего почтового провайдера (например, Postmark SMTP, Mailgun, Amazon SES, Yandex 360, Resend SMTP):

```env
SMTP_HOST=smtp.your-provider.tld
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-secret
SMTP_TLS_REJECT_UNAUTHORIZED=true

MAIL_FROM="forma <no-reply@your-domain.tld>"
MAIL_STORE_INBOX=hello@your-domain.tld
MAIL_TEST_ALLOWLIST=
MAIL_MAX_RETRIES=3
```

## 2. Настройка домена отправителя, SPF и DKIM

1. **Подтверждение домена**: добавьте домен `your-domain.tld` в панели выбранного почтового сервиса и используйте адрес в `MAIL_FROM` строго на этом домене.
2. **SPF-запись (TXT в DNS)**: разрешите серверы провайдера, например:
   `v=spf1 include:_spf.your-provider.tld ~all`
3. **DKIM-запись (TXT / CNAME в DNS)**: добавьте публичный ключ селектора (`selector._domainkey.your-domain.tld`), выданный провайдером, чтобы письма не попадали в спам.
4. **DMARC-запись (`_dmarc.your-domain.tld`)**:
   `v=DMARC1; p=quarantine; rua=mailto:postmaster@your-domain.tld`

## 3. Два независимых почтовых потока

1. **«Записка в магазин» (`POST /api/contacts`)**:
   - Отправляется на серверный `MAIL_STORE_INBOX` с очищенным заголовком `Reply-To` посетителя.
   - Содержит HTML- и текстовую версии с бордовой полосой `#6E1329`, читаемые без загрузки изображений.
2. **Подтверждение заказа (`POST /api/orders`)**:
   - Формируется строго по сохранённой записи заказа (`data/orders.json`).
   - В деморежиме тема начинается с `[Демозаказ]`, а в теле явно указано, что деньги не списаны.
   - Защищено от дублей ключом `dedupeKey = order:<orderNumber>` и хранится в очереди `data/mail-queue.json`.

## 4. Статусы отправки (без ложных обещаний)

- `queued` — письмо поставлено в локальную очередь.
- `accepted_by_provider` — SMTP-сервер принял письмо и вернул `Message-ID`. Фактическая доставка в почтовый ящик получателя подтверждается только при подключении webhook-события провайдера.
- `unconfigured` — не задан `SMTP_HOST`; пользователю честно показывается прямой email магазина.
- `blocked_by_allowlist` — адрес не входит в `MAIL_TEST_ALLOWLIST`.
- `failed` — ошибка SMTP после `MAIL_MAX_RETRIES` попыток; заказ при этом не отменяется.
