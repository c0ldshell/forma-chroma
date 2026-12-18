# Журнал визуальной проверки ассетов — forma (CHROMA)

> Служебный журнал контроля качества. В пользовательский интерфейс магазина не выводится.

## 1. Проверка геометрии и композиции главного кадра (1586 × 992)

- **Эталон композиции**: приложенный референс `Космический_оранжевый_iPhone_Pro.png` (1586 × 992).
- **Результат**: `verification/screenshots/01-hero-burgundy-1586x992.png`.
- **Наложение (50% полупрозрачность)**: `verification/overlays/hero-reference-vs-burgundy-overlay.png`.
- **Парное сравнение**: `verification/overlays/hero-reference-vs-burgundy-sidebyside.png`.
- **Ключевые сверки**:
  - Все 14 устройств построены в точном миллиметровом масштабе по официальным спецификациям Apple (декабрь 2026) на собственном 3D PBR-движке без использования чужих фотографий и без AI-генерации логотипа/линз.
  - Положение знака Apple на задней панели Ceramic Shield iPhone 18 Pro опущено в фактический геометрический центр нижней стеклянной вставки (исправлено завышенное положение из референса).
  - Объективы имеют чистое нейтральное чёрное оптическое стекло с антибликовой дугой и лишены паразитной цветовой тонировки и z-fighting.
  - Вся палитра стартовой сцены iPhone 18 Pro выдержана в бордовой гамме Burgundy (4 реальных цвета: Burgundy, Glacier, Silver, Black). Оранжевый iPhone 17 Pro полностью исключён из стартовой последовательности.

## 2. Таблица покрытия моделей, First-to-Last Frame MP4 и Whip-Pan

| Slug | Модель | URL | Студийные PNG | First-to-Last `reveal.mp4` | Источник ТТХ | Статус |
| --- | --- | --- | --- | --- | --- | --- |
| `iphone-18-pro` | iPhone 18 Pro | `/product/iphone-18-pro` | 27 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://support.apple.com/en-us/148590) | Проверено (3D PBR + MP4) |
| `iphone-18-pro-max` | iPhone 18 Pro Max | `/product/iphone-18-pro-max` | 19 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://support.apple.com/en-us/148591) | Проверено (3D PBR + MP4) |
| `iphone-17` | iPhone 17 | `/product/iphone-17` | 23 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://support.apple.com/en-us/125089) | Проверено (3D PBR + MP4) |
| `macbook-pro-14-m5` | MacBook Pro 14″ (M5 Pro / M5 Max) | `/product/macbook-pro-14-m5` | 15 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://support.apple.com/en-us/126318) | Проверено (3D PBR + MP4) |
| `macbook-air-13-m5` | MacBook Air 13″ (M5) | `/product/macbook-air-13-m5` | 19 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://support.apple.com/en-us/126320) | Проверено (3D PBR + MP4) |
| `ipad-pro-13-m5` | iPad Pro 13″ (M5) | `/product/ipad-pro-13-m5` | 15 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://support.apple.com/en-us/125407) | Проверено (3D PBR + MP4) |
| `ipad-air-11-m4` | iPad Air 11″ (M4) | `/product/ipad-air-11-m4` | 19 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://support.apple.com/en-us/126471) | Проверено (3D PBR + MP4) |
| `apple-watch-series-12` | Apple Watch Series 12 | `/product/apple-watch-series-12` | 27 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://www.apple.com/apple-watch-series-12/specs/) | Проверено (3D PBR + MP4) |
| `apple-watch-ultra-4` | Apple Watch Ultra 4 | `/product/apple-watch-ultra-4` | 11 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://www.apple.com/apple-watch-ultra-4/specs/) | Проверено (3D PBR + MP4) |
| `airpods-pro-3` | AirPods Pro 3 | `/product/airpods-pro-3` | 9 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://www.apple.com/airpods-pro/specs/) | Проверено (3D PBR + MP4) |
| `airpods-5` | AirPods 5 | `/product/airpods-5` | 7 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://www.apple.com/airpods-5/specs/) | Проверено (3D PBR + MP4) |
| `magsafe-charger-25w` | Зарядное устройство MagSafe (25 Вт) | `/product/magsafe-charger-25w` | 9 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://developer.apple.com/accessories/dimensional-drawings/) | Проверено (3D PBR + MP4) |
| `iphone-18-pro-techwoven-case` | Чехол TechWoven с MagSafe для iPhone 18 Pro | `/product/iphone-18-pro-techwoven-case` | 15 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://www.apple.com/shop/product/mkd14zm/a/iphone-18-pro-techwoven-case-with-magsafe-burgundy) | Проверено (3D PBR + MP4) |
| `apple-pencil-pro` | Apple Pencil Pro | `/product/apple-pencil-pro` | 7 PNG | `1.75s (960×720)`, 42 кадров | [Apple](https://www.apple.com/shop/product/mx2d3am/a/apple-pencil-pro) | Проверено (3D PBR + MP4) |
