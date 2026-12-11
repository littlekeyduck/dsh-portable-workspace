# dsh-portable-workspace · 移动工作区

[中文](#中文) · [English](#english) · [Español](#español) · [日本語](#日本語) · [Français](#français) · [Deutsch](#deutsch) · [Русский](#русский)

让 DeepSeek / DSH 在移动硬盘或 U 盘上创建**完全自包含的便携工作区**：会话、插件、工程文件、交付物、日志与账号凭据全部存放在盘上；独立实例、可多开；换一台装了本插件的电脑插上盘即可继续工作。

---

## 中文

### 来源与致谢
本插件基于 **AlecWong / YuJunZhiXue 的 `dsh-portable-workspace`**（原仓库 `Alec6636/dsh-portable-workspace`，MIT 许可）二次开发。核心的便携工作区机制（独立实例、`--patch` 覆盖、`DSH_HOME` 重定向、盘符无关识别、密码与恢复密钥等）来自原作者，在此致谢。

### 本次修改（littlekeyduck fork）
- **一键迁移**：把「迁移会话 / 迁移插件 / 迁移自定义模型」整合到一个界面，三个区域可分别勾选、按顺序执行，带步骤进度显示。
- **迁移会话增强**：本机→便携也复制工程文件；修正路径重写目标；附件/图片随会话一起迁移，解决迁移后图片加载失败；默认过滤无主题会话，可勾选显示。
- **插件迁移**：可从本机客户端勾选已安装插件迁移到便携实例，默认迁移后不自动启动。
- **自定义模型迁移**：把本机 `llm-pi-ai` 的 providers/models 与默认模型选择迁移到便携实例；模型区列出所有模型供勾选；修复配置持久化。
- **工程文件排除规则**：迁移时可按目录名排除 `node_modules`、`.git`、`.tmp` 等，支持自定义，任意层级匹配。
- **实例生命周期**：可单独关闭某个工作区的实例；可选「关闭本机客户端后便携实例继续运行」，下次打开客户端再关。
- **备份**：备份列表新增「打开路径」，在文件管理器中打开对应备份文件夹。
- **统一插件源**：本插件收录在 [dsh-plugins](https://github.com/littlekeyduck/dsh-plugins) 的统一索引里，与其它 littlekeyduck 插件共用同一个源。

### 功能截图
| 主面板 | 工作区卡片 |
| --- | --- |
| ![主面板](docs/screenshots/01-main-panel.png) | ![工作区卡片](docs/screenshots/02-workspace-card.png) |

| 迁移会话 | 备份与恢复 |
| --- | --- |
| ![迁移会话](docs/screenshots/03-session-migrate.png) | ![备份与恢复](docs/screenshots/06-backup-restore.png) |

### 工作原理
打开工作区时，插件生成一份 `--patch` 覆盖层并启动独立便携实例：
```
DeepSeek.exe --expose-internals <cli.js> portable \
    --patch <工作区>/launch/cordis.patch.yml --port 0 --no-open
```
- `DSH_HOME` 指向 `<root>/support/home`，profile、附件、存储全在盘上；
- patch 覆盖 `session-persistence-jsonl.root` / `storage-json.root` → 会话与存储落在工作区目录；
- patch 覆盖 `working-directory.defaultDirectory` / `workspace-controller.documentsDirectory` → 工程与交付落在 `Projects/<id>`；
- 独立实例用随机端口 + token，不污染本机桌面版。

### 安装
从 DSH 插件市场安装，或添加自定义源：
```
https://raw.githubusercontent.com/littlekeyduck/dsh-plugins/main/index.json
```
安装后完全重启 DeepSeek，在侧栏打开「移动工作区」。

### 自定义源
上面的 URL 是 littlekeyduck 所有插件共用的统一索引（format 1）。把它加入 `plugin-market` 的 `indexes`，即可从市场安装本插件与其它插件，并跟随后续版本。索引维护在 [`dsh-plugins`](https://github.com/littlekeyduck/dsh-plugins) 仓库，本仓库不再自带 `index.json`。

> 索引读不到（提示「无法读取此索引」）时换反代：DSH 主进程的 Node `fetch` 访问 `raw.githubusercontent.com` 走 IPv4 会被重置，浏览器能打开不代表市场能读。
>
> ```
> https://gh-proxy.com/https://raw.githubusercontent.com/littlekeyduck/dsh-plugins/main/index.json
> ```

---

## English

### Origin & credits
Fork of **AlecWong / YuJunZhiXue's `dsh-portable-workspace`** (original repo `Alec6636/dsh-portable-workspace`, MIT). The core portable-workspace design — detached instances, `--patch` overlays, `DSH_HOME` redirection, drive-letter-independent discovery, password/recovery — is theirs. Thanks to the original authors.

### Changes in this fork (littlekeyduck)
- **One-click migration**: sessions / plugins / custom models in one dialog; each section independently selectable, executed in order with a step progress bar.
- **Session migration fixes**: local→portable now copies project files; corrected rewrite targets; attachments and images migrate with the session (fixes broken images after migration); untitled sessions hidden by default with an option to show them.
- **Plugin migration**: pick plugins installed in the local client and migrate them into the portable instance; no auto-start by default.
- **Custom model migration**: migrate local `llm-pi-ai` providers/models and the default model; all models listed with checkboxes; fixed config persistence.
- **Exclude rules**: skip `node_modules`, `.git`, `.tmp`, ... (customizable, matched at any depth) when copying project files.
- **Instance lifecycle**: stop a single workspace instance; optional "keep portable instances running when the local client closes".
- **Backups**: "Open path" button reveals the backup folder in the OS file manager.
- **Single market index**: this plugin is listed, together with every other littlekeyduck plugin, in [dsh-plugins](https://github.com/littlekeyduck/dsh-plugins).

### Screenshots
See the tables above (Chinese section); the UI is illustrated visually and needs no translation.

### How it works
Opening a workspace generates a `--patch` overlay and starts a detached instance with `DSH_HOME` pointed at `<root>/support/home`; sessions, storages, projects and deliverables are all redirected onto the drive. Each instance uses a random port + token.

### Install
Install from the DSH plugin market, or add this custom source URL:
```
https://raw.githubusercontent.com/littlekeyduck/dsh-plugins/main/index.json
```
Fully restart DeepSeek, then open "Portable Workspace" from the sidebar.

---

## Español

### Origen y créditos
Este plugin es un fork de **`dsh-portable-workspace` de AlecWong / YuJunZhiXue** (repositorio original `Alec6636/dsh-portable-workspace`, licencia MIT). El diseño central del espacio de trabajo portátil — instancias independientes, superposiciones `--patch`, redirección de `DSH_HOME`, detección independiente de la letra de unidad, contraseña y recuperación — es obra de los autores originales. Gracias.

### Cambios en este fork (littlekeyduck)
- **Migración con un clic**: sesiones / plugins / modelos personalizados en un mismo diálogo, cada sección seleccionable por separado, ejecutadas en orden con barra de progreso.
- **Migración de sesiones**: local→portátil ahora copia los archivos del proyecto; rutas reescritas correctamente; los adjuntos y las imágenes se migran con la sesión; las sesiones sin título se ocultan por defecto.
- **Migración de plugins**: elige plugins instalados en el cliente local y migra a la instancia portátil; sin inicio automático por defecto.
- **Migración de modelos personalizados**: migra providers/models de `llm-pi-ai` y el modelo por defecto; todos los modelos listados con casillas; corregida la persistencia.
- **Reglas de exclusión**: omite `node_modules`, `.git`, `.tmp`, ... (personalizable, en cualquier nivel) al copiar archivos.
- **Ciclo de vida**: detener una instancia concreta; opción de mantener las instancias activas al cerrar el cliente local.
- **Copias de seguridad**: botón "Abrir ruta" muestra la carpeta de la copia en el explorador.
- **Índice único**: este plugin se publica junto con los demás plugins de littlekeyduck en [dsh-plugins](https://github.com/littlekeyduck/dsh-plugins).

### Instalación
Instala desde el mercado de plugins de DSH o añade esta fuente personalizada:
```
https://raw.githubusercontent.com/littlekeyduck/dsh-plugins/main/index.json
```
Reinicia DeepSeek por completo y abre "Espacio de trabajo portátil" en la barra lateral.

---

## 日本語

### 出自とクレジット
本プラグインは **AlecWong / YuJunZhiXue 氏の `dsh-portable-workspace`**（元リポジトリ `Alec6636/dsh-portable-workspace`、MIT ライセンス）のフォークです。独立インスタンス、`--patch` オーバーレイ、`DSH_HOME` リダイレクト、ドライブ文字非依存の検出、パスワード/復旧などの中核設計は原作者によるものです。感謝します。

### 本フォークの変更点（littlekeyduck）
- **ワンクリック移行**：セッション / プラグイン / カスタムモデルを一画面で選択、各セクション個別に切り替え可能、順番に実行し進捗バーを表示。
- **セッション移行の改善**：ローカル→ポータブルでもプロジェクトファイルをコピー、パス書き換え先を修正、添付画像も一緒に移行（移行後の画像表示失敗を修正）、無題セッションは既定で非表示。
- **プラグイン移行**：ローカルクライアントのインストール済みプラグインを選択して移行、既定では移行後に自動起動しない。
- **カスタムモデル移行**：`llm-pi-ai` の providers/models と既定モデルを移行、全モデルをチェックボックスで選択、設定の永続化を修正。
- **除外ルール**：プロジェクトコピー時に `node_modules` / `.git` / `.tmp` などを任意階層で除外（カスタマイズ可）。
- **インスタンス管理**：個別インスタンスの停止、ローカルクライアント終了後もポータブルインスタンスを維持するオプション。
- **バックアップ**：「パスを開く」ボタンでバックアップ folder をファイルマネージャーで表示。
- **統一インデックス**：本プラグインは他の littlekeyduck プラグインと一緒に [dsh-plugins](https://github.com/littlekeyduck/dsh-plugins) に収録されています。

### インストール
DSH プラグインmarket から、または以下のカスタムソースから導入：
```
https://raw.githubusercontent.com/littlekeyduck/dsh-plugins/main/index.json
```
DeepSeek を完全に再起動し、サイドバーから「移動ワークスペース」を開いてください。

---

## Français

### Origine et remerciements
Fork de **`dsh-portable-workspace` par AlecWong / YuJunZhiXue** (dépôt d'origine `Alec6636/dsh-portable-workspace`, licence MIT). La conception centrale — instances détachées, superpositions `--patch`, redirection `DSH_HOME`, détection indépendante de la lettre de lecteur, mot de passe/récupération — est l'œuvre des auteurs originaux. Merci.

### Modifications de ce fork (littlekeyduck)
- **Migration en un clic** : sessions / plugins / modèles personnalisés dans une même boîte, chaque section activable séparément, exécution ordonnée avec barre de progression.
- **Migration des sessions** : local→portable copie désormais les fichiers du projet ; cibles de réécriture corrigées ; pièces jointes et images migrées avec la session (correction des images cassées) ; sessions sans titre masquées par défaut.
- **Migration des plugins** : choisissez les plugins installés localement et migrez-les vers l'instance portable ; pas de démarrage automatique par défaut.
- **Migration des modèles** : migre les providers/models `llm-pi-ai` et le modèle par défaut ; tous les modèles listés avec cases à cocher ; persistance corrigée.
- **Règles d'exclusion** : ignorer `node_modules`, `.git`, `.tmp`, ... (personnalisable, à tout niveau) lors de la copie.
- **Cycle de vie** : arrêter une instance précise ; option pour garder les instances actives à la fermeture du client local.
- **Sauvegardes** : bouton « Ouvrir le chemin » révélant le dossier de sauvegarde.
- **Index unique** : ce plugin figure, avec tous les autres plugins littlekeyduck, dans [dsh-plugins](https://github.com/littlekeyduck/dsh-plugins).

### Installation
Installez depuis le market de plugins DSH ou ajoutez cette source personnalisée :
```
https://raw.githubusercontent.com/littlekeyduck/dsh-plugins/main/index.json
```
Redémarrez complètement DeepSeek puis ouvrez « Espace de travail portable » dans la barre latérale.

---

## Deutsch

### Herkunft und Danksagung
Fork von **`dsh-portable-workspace` von AlecWong / YuJunZhiXue** (Originalrepo `Alec6636/dsh-portable-workspace`, MIT-Lizenz). Das Kernkonzept — getrennte Instanzen, `--patch`-Overlays, `DSH_HOME`-Umleitung, laufwerksbuchstabenunabhängige Erkennung, Passwort/Wiederherstellung — stammt von den Originalautoren. Danke.

### Änderungen in diesem Fork (littlekeyduck)
- **Ein-Klick-Migration** : Sitzungen / Plugins / eigene Modelle in einem Dialog, jede Sektion einzeln auswählbar, sequentielle Ausführung mit Fortschrittsbalken.
- **Sitzungsmigration** : lokal→portable kopiert jetzt Projektdateien; Rewrite-Ziele korrigiert; Anhänge und Bilder wandern mit der Sitzung (behebt fehlende Bilder nach Migration); unbenannte Sitzungen standardmäßig ausgeblendet.
- **Plugin-Migration** : lokal installierte Plugins auswählen und in die portable Instanz migrieren; kein automatisierter Start standardmäßig.
- **Modell-Migration** : `llm-pi-ai` Provider/Modelle und Standardmodell migrieren; alle Modelle mit Checkboxen; Persistenz korrigiert.
- **Ausschlussregeln** : `node_modules`, `.git`, `.tmp`, ... (anpassbar, auf jeder Ebene) beim Kopieren überspringen.
- **Instanzverwaltung** : einzelne Instanz stoppen; Option, portable Instanzen beim Schließen des lokalen Clients laufen zu lassen.
- **Backups** : Schaltfläche „Pfad öffnen" zeigt den Backup-Ordner im Dateimanager.
- **Ein gemeinsamer Index**: dieses Plugin steht zusammen mit allen anderen littlekeyduck-Plugins in [dsh-plugins](https://github.com/littlekeyduck/dsh-plugins).

### Installation
Aus dem DSH-Plugin-Market oder über diese benutzerdefinierte Quelle installieren:
```
https://raw.githubusercontent.com/littlekeyduck/dsh-plugins/main/index.json
```
DeepSeek vollständig neu starten und „Portabler Arbeitsbereich" in der Seitenleiste öffnen.

---

## Русский

### Происхождение и благодарности
Это форк **`dsh-portable-workspace` от AlecWong / YuJunZhiXue** (оригинальный репозиторий `Alec6636/dsh-portable-workspace`, лицензия MIT). Основная идея переносимого рабочего пространства — отдельные экземпляры, наложения `--patch`, перенаправление `DSH_HOME`, определение без привязки к букве диска, пароль/восстановление — принадлежит оригинальным авторам. Спасибо.

### Изменения в этом форке (littlekeyduck)
- **Миграция в один клик** : сеансы / плагины / пользовательские модели в одном окне; каждый раздел включается отдельно; последовательное выполнение с индикатором прогресса.
- **Миграция сеансов** : локальный→переносимый теперь копирует файлы проекта; исправлены цели перезаписи путей; вложения и изображения переносятся вместе с сеансом (исправлена загрузка картинок после миграции); сеансы без заголовка скрыты по умолчанию.
- **Миграция плагинов** : выбор установленных локально плагинов для переноса в переносимый экземпляр; без автозапуска по умолчанию.
- **Миграция моделей** : перенос `llm-pi-ai` providers/models и модели по умолчанию; все модели со флажками; исправлено сохранение настроек.
- **Правила исключения** : пропускать `node_modules`, `.git`, `.tmp`, ... (настраиваемо, на любом уровне) при копировании.
- **Управление экземплярами** : остановка одного экземпляра; опция сохранять переносимые экземпляры при закрытии локального клиента.
- **Резервные копии** : кнопка «Открыть путь» показывает папку копии в файловом менеджере.
- **Единый индекс**: плагин публикуется вместе с остальными плагинами littlekeyduck в [dsh-plugins](https://github.com/littlekeyduck/dsh-plugins).

### Установка
Установите из маркета плагинов DSH или добавьте пользовательский источник:
```
https://raw.githubusercontent.com/littlekeyduck/dsh-plugins/main/index.json
```
Полностью перезапустите DeepSeek и откройте «Переносимое рабочее пространство» в боковой панели.

---

MIT License · Copyright (c) AlecWong / YuJunZhiXue · Fork changes © littlekeyduck
