# Загрузчик страниц (JS)

[![hexlet-check](https://github.com/dnssk/backend-project-4/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/dnssk/backend-project-4/actions) [![CI](https://github.com/dnssk/backend-project-4/actions/workflows/main.yml/badge.svg)](https://github.com/dnssk/backend-project-4/actions)

На базовом уровне научитесь работать с асинхронным кодом в JavaScript, писать тесты на Mock / Stub, работать с ошибками и исключениями, DOM, promises, async / await, работать с HTTP.

Учебный проект Хекслета: https://ru.hexlet.io/programs/backend<br>
Как это должно работать: https://asciinema.org/a/dVKok25V5xW2SkjMF4LE8fZOw

## Стек

- JavaScript
- Node.js

## Минимальные требования

- 🟣 **Node.js** 20.11+
- 📦 **npm**
- 👾 **make**

## Установка

<!-- Опишите установку: клонирование, зависимости, переменные окружения -->

```bash
git clone https://github.com/dnssk/backend-project-4.git
cd backend-project-4
make install
npm link
```

- `npm link` — регистрирует исполняемые файлы пакета глобально, после чего утилита запускается по имени `page-loader` как обычная команда.

## Описание проекта

PageLoader – утилита командной строки, которая скачивает страницы из интернета и сохраняет их на компьютере. Вместе со страницей она скачивает все ресурсы (картинки, стили и js) давая возможность открывать страницу без интернета.

По такому же принципу устроено сохранение страниц в браузере 

Поддерживается:

- Отладочное логирование (`DEBUG=page-loader*`)
- Обработка сетевых и файловых ошибок

## Использование

| 🔖 Задача | 👀 Демонстрация |
|:---|:---:|
| Загрузка веб-страницы | [![asciinema](https://img.shields.io/badge/asciinema-смотреть-blueviolet)](https://asciinema.org/a/9dWbyUvmaKgie4yt) |
| Загрузка веб-страницы (HTML + картинки) | [![asciinema](https://img.shields.io/badge/asciinema-смотреть-blueviolet)](https://asciinema.org/a/bo7FOXo2mvhsgexZ) |
| Загрузка веб-страницы (HTML, CSS, JS, картинки) | [![asciinema](https://img.shields.io/badge/asciinema-смотреть-blueviolet)](https://asciinema.org/a/ac3oNCS1xKyCAx8W) |
| Отладка и логирование | [![asciinema](https://img.shields.io/badge/asciinema-смотреть-blueviolet)](https://asciinema.org/a/DafRKsr7oQWCYBuO) |
| Обработка ошибок | [![asciinema](https://img.shields.io/badge/asciinema-смотреть-blueviolet)](https://asciinema.org/a/33vd2VHFoT9usgKw) |
| Отображение загрузки | [![asciinema](https://img.shields.io/badge/asciinema-смотреть-blueviolet)](https://asciinema.org/a/vNJUlxCo3rR5r7s7) |
---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
