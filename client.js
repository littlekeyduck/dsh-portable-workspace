/**
 * `dsh-portable-workspace` — Client half.
 *
 * One hand-written CommonJS factory registered into the browser module loader
 * (no bundler, no JSX, no TypeScript; the only runtime import is `react`).
 *
 * Surfaces:
 *  - `sidebar.panellist` — a "移动工作区" row in the sidebar's global-panel nav.
 *  - `main` (key `portable-workspace`) — the page that row opens: volumes on
 *    this machine, their workspaces, and the create / unlock / install /
 *    migrate / open actions.
 *
 * Both read and write through the authenticated, Connection-fenced
 * `/portable-workspace/*` routes, so the panel, the agent tool and the Host
 * half always agree on what a workspace is.
 *
 * @module dsh-portable-workspace/client
 */

window.__ModuleLoader__.load({
  id: 'dsh-portable-workspace',
  factory(require) {
    'use strict'

    const React = require('react')
    const h = React.createElement

    /** Dictionary namespace owned by this plugin. */
    const NS = 'portable-workspace'
    /** Host route prefix owned by the Host half. */
    const ROUTE_PREFIX = '/portable-workspace'
    /** Main-panel id of this page; the sidebar row reuses it as its list id. */
    const PANEL_ID = 'portable-workspace'

    // #region dictionaries
    const zh = {
      'panel.title': '移动工作区',
      'panel.subtitle': '会话、插件与交付都存放在移动盘上，不占这台电脑。',
      'panel.scan': '重新扫描',
      'panel.scanning': '正在扫描磁盘…',
      'panel.empty': '没有发现移动工作区。请插入移动盘，或在下面初始化一个。',
      'panel.offlineTitle': '脱机的盘',
      'panel.offlineRemove': '移除',
      'panel.offlineRemoveHint': '只从列表移除记录，不删除盘上的任何文件',
      'panel.offlineRemoved': '已移除脱机盘记录',
      'panel.noWorkspace': '这块盘上还没有工作区。',
      'panel.createTitle': '新建移动工作区',
      'panel.createInstance': '新建便携实例',
      'panel.defaultWorkspaceName': '主工作区',
      'panel.name': '名称',
      'panel.namePlaceholder': '例如：甲方案',
      'panel.passwordLabel': '密码（留空则不设密码）',
      'panel.passwordPlaceholder': '可留空',
      'panel.passwordConfirmLabel': '确认密码',
      'panel.passwordConfirmPlaceholder': '再输入一次',
      'panel.passwordMismatch': '两次输入的密码不一致。',
      'panel.showPassword': '显示密码',
      'panel.hidePassword': '隐藏密码',
      'panel.notes': '备注',
      'panel.create': '创建',
      'panel.cancel': '取消',
      'panel.open': '打开',
      'panel.opening': '正在打开…',
      'panel.unlockTitle': '工作区密码',
      'panel.unlock': '解锁',
      'panel.wrongPassword': '密码不正确。',
      'panel.pluginsTitle': '缺少插件',
      'panel.pluginsBody': '这台电脑上还缺少这个工作区依赖的插件。',
      'panel.install': '一键安装缺失插件',
      'panel.installOptional': '连可选插件一起装',
      'panel.skip': '跳过，直接打开',
      'panel.installing': '正在安装…',
      'panel.running': '运行中',
      'panel.stopped': '未运行',
      'panel.offline': '脱机',
      'panel.locked': '有密码',
      'panel.unlocked': '无密码',
      'panel.migrate': '迁移',
      'panel.delete': '删除',
      'panel.deleteConfirm': '删除这个工作区？它的会话与日志会一起删除。',
      'panel.settings': '设置',
      'panel.projectDir': '记忆目录',
      'panel.logs': '启动日志',
      'panel.starter': '生成启动脚本',
      'panel.free': '可用',
      'panel.dshVersion': 'DSH 版本',
      'panel.pluginVersion': '插件版本',
      'panel.unknownVersion': '未知',
      'panel.initRoot': '初始化这块盘',
      'panel.rootPath': '移动工作区根目录',
      'panel.rootPlaceholder': 'H:\\Portable-DSH',
      'panel.init': '初始化',
      'panel.ready': '已就绪',
      'panel.launchUrl': '便携实例地址',
      'panel.copy': '复制',
      'panel.copied': '已复制',
      'panel.openInstance': '在新窗口打开',
      'panel.retry': '重试',
      'panel.dismiss': '关闭',
      'panel.fixedPort': '固定端口',
      'panel.fixedPortPlaceholder': '例如 51234',
      'panel.fixedPortHint': '端口范围 1024–65535，留空则每次随机分配。',
      'panel.changePort': '更换端口',
      'panel.changingPort': '正在更换端口…',
      'panel.portBusy': '端口被占用，请更换端口。',
      'panel.portInvalid': '端口必须是 1024–65535 之间的整数。',
      'panel.portSaved': '已保存，下次打开继续用这个端口。',
      'panel.portSame': '与旧端口一致，未作变更。',
      'panel.portAuto': '当前为自动分配端口，重启后可能变化。',
      'panel.optional': '可选',
      'panel.required': '必需',
      'panel.noPlugins': '这个工作区没有声明插件依赖。',
      'panel.conflict': '兼容性冲突',
      'panel.conflictBody': '以下插件与本机 DeepSeek Harness 版本不兼容：',
      'panel.conflictAdvice': '处理方案',
      'panel.moveTo': '迁移到',
      'panel.migrateMove': '迁移后删除源工作区',
      'panel.migrateGo': '开始迁移',
      'panel.migrating': '正在迁移…',
      'panel.migratePasswordLabel': '工作区密码',
      'panel.migratePasswordPlaceholder': '这个工作区有密码，请输入后再迁移',
      'panel.migrateQueued': '已把 {count} 个插件写入清单；下次打开该工作区会提示「一键安装缺少的插件」（安装日志在 plugins.log）',
      'panel.volumeCount': '{count} 个工作区',
      'panel.machine': '这台电脑',
      'panel.refreshHint': '插拔移动盘后点「重新扫描」。',
      'panel.accountImport': '同步本机登录',
      'panel.accountReady': '已登录',
      'panel.accountMissing': '这块盘上的实例还没登录',
      'panel.accountNoLocal': '本机也没有登录信息',
      'panel.accountImported': '登录信息已同步',
      'panel.accountBody': '把这台电脑上的 DSH 登录信息复制到移动盘，之后在任何电脑上打开这个工作区都不用重新登录。只复制凭据文件，不改动本机数据。',
      'panel.working': '处理中…',
      'panel.logout': '登出',
      'panel.logoutDone': '已登出，下次打开需要重新验证密码。',
      'panel.unlockedBadge': '已解锁',
      'panel.changePassword': '修改密码',
      'panel.changePasswordTitle': '修改工作区密码',
      'panel.oldPassword': '当前密码',
      'panel.oldPasswordPlaceholder': '输入当前密码（无密码则留空）',
      'panel.newPassword': '新密码',
      'panel.newPasswordPlaceholder': '留空表示取消密码',
      'panel.confirmNewPassword': '确认新密码',
      'panel.confirmNewPasswordPlaceholder': '再输入一次新密码',
      'panel.passwordChanged': '密码已修改',
      'panel.addPlugin': '添加插件',
      'panel.addPluginTitle': '添加插件到这块盘',
      'panel.addPluginBody': '从 npm 官方源下载并安装到移动盘上的便携配置里（不复制本机插件），会自动把市场短名补全为完整包名、并挑选与本机 DSH 兼容的版本。安装后重启便携实例生效。',
      'panel.pluginSpec': '包名（完整 npm 包名，含 @作者/ 前缀）',
      'panel.pluginSpecPlaceholder': 'dsh-web-all 或 @linxin666/dsh-web-all@0.4.14',
      'panel.addPluginOptional': '作为可选插件（可跳过）',
      'panel.pluginAdded': '插件已添加：',
      'panel.migratePlugins': '迁移本机插件',
      'panel.migratePluginsTitle': '从本机客户端迁移插件',
      'panel.migratePluginsBody': '勾选当前客户端已安装的插件，迁移到这个便携实例。同一插件会从本机版本安装，避免重复下载不同版本。',
      'panel.migratePluginsNone': '本机客户端没有可迁移的第三方插件。',
      'panel.migratePluginsAutoStart': '迁移完成后自动启动便携实例',
      'panel.migratePluginsGo': '迁移并启动',
      'panel.pluginsMigrated': '已迁移插件：',
      'panel.unifiedMigrate': '一键迁移',
      'panel.unifiedMigrateTitle': '一键迁移到便携实例',
      'panel.unifiedMigrateBody': '在同一个界面选择要迁移的会话、插件和自定义模型配置；每一项都可单独开关，确认后按顺序执行。迁移不会自动启动实例。',
      'panel.unifiedMigrateGo': '开始一键迁移',
      'panel.umLoadSessionsFail': '会话列表读取失败',
      'panel.umLoadPluginsFail': '本机插件读取失败',
      'panel.umLoadModelFail': '模型配置读取失败',
      'panel.umNothing': '没有需要迁移的项目。',
      'panel.modelMigrate': '迁移自定义模型配置',
      'panel.modelCurrent': '当前默认模型',
      'panel.modelNone': '本机客户端没有检测到自定义模型配置。',
      'panel.modelMigrated': '已迁移模型配置',
      'panel.modelSelectHint': '选择要迁移的模型（默认全选），默认模型会自动指向其中一个。',
      'panel.excludeHint': '迁移工程文件时排除以下文件夹（任意层级匹配，避免复制 node_modules、.git 等大目录）。',
      'panel.excludeCustomPlaceholder': '自定义目录名，逗号分隔',
      'panel.excludeAdd': '添加',
      'panel.excludeCurrent': '当前排除',
      'panel.excludeNone': '当前不排除任何目录（会复制全部）',
      'panel.stopInstance': '关闭实例',
      'panel.instanceStopped': '实例已关闭',
      'panel.umProgress': '迁移进度',
      'panel.umDone': '全部完成',
      'panel.deletePhrase': '请输入下面的文字确认删除',
      'panel.deletePhraseLabel': '确认文字',
      'panel.deletePhraseHint': '我已知晓删除该工作区，无法恢复！',
      'panel.deletePasswordLabel': '工作区密码',
      'panel.deletePasswordPlaceholder': '有密码则输入，无密码留空',
      'panel.deleteNow': '确认删除',
      'panel.deleteInstance': '删除整个实例',
      'panel.deleteInstanceWarn': '警告：这会删除该盘上的整个实例（所有工作区、会话、工程与交付），不可恢复！',
      'panel.deleteConfirmWord': '确认',
      'panel.accountLogout': '退出登录',
      'panel.accountLogoutBody': '删除移动盘上复制过来的登录凭据。下次打开如需使用账号，请重新点「同步本机登录」。',
      'panel.signedOut': '已退出登录',
      'panel.stopAll': '关闭全部便携实例',
      'panel.stopAllWorking': '正在关闭…',
      'panel.stopAllDone': '已关闭 {count} 个便携实例',
      'panel.stopAllCookiePruned': '已顺带清理过期失效 Cookie',
      'panel.runningInstances': '当前有 {count} 个便携实例在运行中：{names}',
      'panel.rename': '重命名',
      'panel.renameTitle': '修改工作区名称',
      'panel.renamed': '名称已修改',
      'panel.renameGo': '保存名称',
      'panel.sessionMigrate': '迁移会话',
      'panel.sessionMigrateTitle': '迁移会话',
      'panel.sessionMigrateBody': '勾选要迁移的会话，选择来源和目标；会话日志、工程文件与交付物会一并复制。',
      'panel.sessionFrom': '来源',
      'panel.sessionTo': '目标',
      'panel.thisWorkspace': '当前工作区',
      'panel.localWorkspace': '本机（非移动工作区）',
      'panel.sessionSelectAll': '全选',
      'panel.sessionNone': '没有可迁移的会话',
      'panel.sessionMove': '迁移后从来源删除（移动而非复制）',
      'panel.sessionMigrateGo': '开始迁移',
      'panel.sessionMigrated': '已迁移 {count} 个会话',
      'panel.sessionMigratedDetail': '已迁移 {count} 个会话：工程/交付文件 {files} 个、附件 {attachments} 个，正文中 {paths} 处旧路径已改写为新目录。',
      'panel.sessionMigrateRebase': '工程文件、交付物与附件会一起复制；会话正文里的旧绝对路径会改写为新目录，换电脑后仍能定位。',
      'panel.backup': '备份与恢复',
      'panel.backupTitle': '备份与恢复',
      'panel.backupNow': '立即备份',
      'panel.backupDone': '备份已创建',
      'panel.backupList': '已有备份',
      'panel.backupEmpty': '还没有备份',
      'panel.backupOpenPath': '打开路径',
      'panel.maxBackupCount': '最多保留份数',
      'panel.autoBackup': '每次打开工作区前自动备份',
      'panel.saveSettings': '保存设置',
      'panel.keepRunningHint': '关闭本机客户端后，便携实例继续运行（下次打开客户端可再关闭）',
      'panel.settingsSaved': '设置已保存',
      'panel.restore': '恢复',
      'panel.restoreTo': '恢复到',
      'panel.restorePhrase': '请输入下面的文字确认恢复',
      'panel.restorePhraseLabel': '确认文字',
      'panel.restorePhraseHint': '我已知晓恢复操作将覆盖原有移动工作区，请谨慎操作！',
      'panel.restorePasswordLabel': '被覆盖工作区的密码',
      'panel.restorePasswordPlaceholder': '有密码则输入，无密码留空',
      'panel.restoreNow': '确认恢复',
      'panel.restoreDone': '恢复完成',
      'panel.restoreWarning': '恢复会覆盖目标工作区的全部内容，请谨慎操作。',
      'panel.backupKindManual': '手动',
      'panel.backupKindAuto': '自动',
      'panel.backupKindPre': '恢复前留底',
      'panel.workspacePassword': '工作区密码',
      'panel.workspacePasswordPlaceholder': '有密码则输入，无密码留空',
      'panel.hintLabel': '密码提示（可选）',
      'panel.hintPlaceholder': '写一句帮自己想起密码的提示，别直接写密码',
      'panel.forgotPassword': '忘记密码？',
      'panel.showHint': '密码提示',
      'panel.recoveryTitle': '保存恢复密钥',
      'panel.recoveryWarn': '这串恢复密钥只显示这一次，请立即抄写并妥善保存；以后无法再查看。忘记密码时用它重设密码。',
      'panel.recoveryCodeLabel': '恢复密钥',
      'panel.recoveryCodePlaceholder': '例如 K7Q2-M9XP-3RTB-WH5N',
      'panel.recoveryGotIt': '我已抄写保存',
      'panel.recoverTitle': '用恢复密钥重设密码',
      'panel.recoverBody': '输入创建或修改密码时给你的恢复密钥，无需旧密码即可设置新密码。成功后会生成一串新的恢复密钥。',
      'panel.recoverGo': '重设密码',
      'panel.recovered': '密码已重设',
      'panel.sessionVerifyTitle': '先验证工作区密码',
      'panel.sessionVerifyBody': '该工作区设有密码。为保护会话隐私，请先验证密码，再进入迁移会话页面。',
      'panel.sessionVerifyGo': '验证并进入',
      'panel.sessionNoTitle': '（无主题会话）',
      'panel.sessionShowUntitled': '显示无主题会话（默认隐藏）',
      'panel.declaredPlugins': '依赖插件',
      'panel.declaredExpand': '展开',
      'panel.declaredCollapse': '收起',
      'panel.declaredRemove': '从清单移除',
      'panel.declaredRemoveTitle': '从清单移除插件',
      'panel.declaredRemoveBody': '移除后，这台电脑打开该工作区将不再提示安装此插件。此操作只修改依赖清单，不卸载已安装的插件。',
      'panel.declaredRemoveGo': '移除',
      'panel.declaredRemoved': '已从依赖清单移除',
      'panel.declaredRemoveMissing': '从清单移除并跳过',
      'error.network': '无法连接 DSH 主机，请确认页面与主机的连接正常后重试。',
      'error.http': '请求失败（HTTP {status}）。',
      'error.unknown': '发生未知错误，请重试。',
    }
    const en = {
      'panel.title': 'Portable Workspace',
      'panel.subtitle': 'Sessions, plugins and deliverables live on the drive, not on this computer.',
      'panel.scan': 'Rescan',
      'panel.scanning': 'Scanning drives…',
      'panel.empty': 'No portable root found. Insert the drive, or initialize one below.',
      'panel.offlineTitle': 'Offline volumes',
      'panel.offlineRemove': 'Remove',
      'panel.offlineRemoveHint': 'Only removes the entry from the list; no files on the drive are deleted',
      'panel.offlineRemoved': 'Offline drive removed',
      'panel.noWorkspace': 'No workspace on this volume yet.',
      'panel.createTitle': 'New workspace',
      'panel.createInstance': 'New portable instance',
      'panel.defaultWorkspaceName': 'Main workspace',
      'panel.name': 'Name',
      'panel.namePlaceholder': 'e.g. Client Alpha',
      'panel.passwordLabel': 'Password (leave empty for none)',
      'panel.passwordPlaceholder': 'Optional',
      'panel.passwordConfirmLabel': 'Confirm password',
      'panel.passwordConfirmPlaceholder': 'Type it again',
      'panel.passwordMismatch': 'The two passwords do not match.',
      'panel.showPassword': 'Show password',
      'panel.hidePassword': 'Hide password',
      'panel.notes': 'Notes',
      'panel.create': 'Create',
      'panel.cancel': 'Cancel',
      'panel.open': 'Open',
      'panel.opening': 'Opening…',
      'panel.unlockTitle': 'Workspace password',
      'panel.unlock': 'Unlock',
      'panel.wrongPassword': 'Wrong password.',
      'panel.pluginsTitle': 'Missing plugins',
      'panel.pluginsBody': 'This computer does not have every plugin this workspace depends on.',
      'panel.install': 'Install missing plugins',
      'panel.installOptional': 'Install optional ones too',
      'panel.skip': 'Skip, open anyway',
      'panel.installing': 'Installing…',
      'panel.running': 'Running',
      'panel.stopped': 'Stopped',
      'panel.offline': 'Offline',
      'panel.locked': 'Password protected',
      'panel.unlocked': 'No password',
      'panel.migrate': 'Move',
      'panel.delete': 'Delete',
      'panel.deleteConfirm': 'Delete this workspace? Its sessions and logs are removed.',
      'panel.settings': 'Settings',
      'panel.projectDir': 'Memory folder',
      'panel.logs': 'Launch log',
      'panel.starter': 'Write launcher script',
      'panel.free': 'free',
      'panel.dshVersion': 'DSH version',
      'panel.pluginVersion': 'Plugin version',
      'panel.unknownVersion': 'unknown',
      'panel.initRoot': 'Initialize this drive',
      'panel.rootPath': 'Portable root path',
      'panel.rootPlaceholder': 'H:\\Portable-DSH',
      'panel.init': 'Initialize',
      'panel.ready': 'Ready',
      'panel.launchUrl': 'Portable instance URL',
      'panel.copy': 'Copy',
      'panel.copied': 'Copied',
      'panel.openInstance': 'Open in a new window',
      'panel.retry': 'Retry',
      'panel.dismiss': 'Dismiss',
      'panel.fixedPort': 'Fixed port',
      'panel.fixedPortPlaceholder': 'e.g. 51234',
      'panel.fixedPortHint': 'Ports 1024-65535; leave it empty to auto-assign a random port each time.',
      'panel.changePort': 'Change port',
      'panel.changingPort': 'Changing port…',
      'panel.portBusy': 'This port is already in use. Pick another port.',
      'panel.portInvalid': 'The port must be an integer between 1024 and 65535.',
      'panel.portSaved': 'Saved — this port will be reused next time.',
      'panel.portSame': 'Same as the saved port — nothing changed.',
      'panel.portAuto': 'Port is auto-assigned and may change after a restart.',
      'panel.optional': 'optional',
      'panel.required': 'required',
      'panel.noPlugins': 'This workspace declares no plugin dependencies.',
      'panel.conflict': 'Compatibility conflict',
      'panel.conflictBody': 'These plugins are incompatible with the DeepSeek Harness version on this computer:',
      'panel.conflictAdvice': 'What to do',
      'panel.moveTo': 'Move to',
      'panel.migrateMove': 'Delete the source workspace after the move',
      'panel.migrateGo': 'Start moving',
      'panel.migrating': 'Moving…',
      'panel.migratePasswordLabel': 'Workspace password',
      'panel.migratePasswordPlaceholder': 'This workspace is protected — enter its password to move it',
      'panel.migrateQueued': '{count} plugins queued; the next open will prompt "Install missing plugins" (log: plugins.log)',
      'panel.volumeCount': '{count} workspaces',
      'panel.machine': 'This computer',
      'panel.refreshHint': 'Rescan after plugging or unplugging a drive.',
      'panel.accountImport': 'Copy my sign-in',
      'panel.accountReady': 'Signed in',
      'panel.accountMissing': 'The instance on this drive is not signed in',
      'panel.accountNoLocal': 'Nothing to copy from this machine',
      'panel.accountImported': 'Sign-in copied',
      'panel.accountBody': 'Copy this computer\'s DSH sign-in onto the removable drive, so the workspace needs no fresh login on any other computer. Only the credential files are copied; local data is untouched.',
      'panel.working': 'Working…',
      'panel.logout': 'Log out',
      'panel.logoutDone': 'Signed out. The password is required again on the next open.',
      'panel.unlockedBadge': 'Unlocked',
      'panel.changePassword': 'Change password',
      'panel.changePasswordTitle': 'Change workspace password',
      'panel.oldPassword': 'Current password',
      'panel.oldPasswordPlaceholder': 'Current password (leave empty if none)',
      'panel.newPassword': 'New password',
      'panel.newPasswordPlaceholder': 'Leave empty to remove the password',
      'panel.confirmNewPassword': 'Confirm new password',
      'panel.confirmNewPasswordPlaceholder': 'Type the new password again',
      'panel.passwordChanged': 'Password changed',
      'panel.addPlugin': 'Add plugin',
      'panel.addPluginTitle': 'Add a plugin to this drive',
      'panel.addPluginBody': 'Downloaded from the npm registry into the portable profile on the drive (not copied from this computer). Market short names and DSH-compatible versions are resolved automatically. Restart the portable instance for it to take effect.',
      'panel.pluginSpec': 'Package name (full npm name, with @scope/ prefix)',
      'panel.pluginSpecPlaceholder': 'dsh-web-all or @linxin666/dsh-web-all@0.4.14',
      'panel.addPluginOptional': 'Optional plugin (can be skipped)',
      'panel.pluginAdded': 'Plugin added:',
      'panel.migratePlugins': 'Migrate local plugins',
      'panel.migratePluginsTitle': 'Migrate plugins from this client',
      'panel.migratePluginsBody': 'Select plugins installed in the current client to migrate into this portable instance. Each plugin is installed from the local version, avoiding duplicate downloads of different versions.',
      'panel.migratePluginsNone': 'No third-party plugins are installed in the local client.',
      'panel.migratePluginsAutoStart': 'Auto-start the portable instance after migration',
      'panel.migratePluginsGo': 'Migrate and start',
      'panel.pluginsMigrated': 'Plugins migrated:',
      'panel.unifiedMigrate': 'One-click migrate',
      'panel.unifiedMigrateTitle': 'One-click migrate to portable instance',
      'panel.unifiedMigrateBody': 'Choose sessions, plugins and custom model config in one place; each section can be toggled independently and runs in order. The instance is not started automatically.',
      'panel.unifiedMigrateGo': 'Start one-click migration',
      'panel.umLoadSessionsFail': 'Failed to load sessions',
      'panel.umLoadPluginsFail': 'Failed to load local plugins',
      'panel.umLoadModelFail': 'Failed to load model config',
      'panel.umNothing': 'Nothing to migrate.',
      'panel.modelMigrate': 'Migrate custom model config',
      'panel.modelCurrent': 'Current default model',
      'panel.modelNone': 'No custom model config detected in the local client.',
      'panel.modelMigrated': 'Model config migrated',
      'panel.modelSelectHint': 'Select models to migrate (all selected by default); the default model will point to one of them.',
      'panel.excludeHint': 'Skip these folders when copying project files (matched at any depth; avoids large node_modules/.git trees).',
      'panel.excludeCustomPlaceholder': 'Custom folder names, comma separated',
      'panel.excludeAdd': 'Add',
      'panel.excludeCurrent': 'Excluding',
      'panel.excludeNone': 'Excluding nothing (everything will be copied)',
      'panel.stopInstance': 'Stop instance',
      'panel.instanceStopped': 'Instance stopped',
      'panel.umProgress': 'Migration progress',
      'panel.umDone': 'All done',
      'panel.deletePhrase': 'Type the phrase below to confirm deletion',
      'panel.deletePhraseLabel': 'Confirmation phrase',
      'panel.deletePhraseHint': 'I understand this workspace will be permanently deleted',
      'panel.deletePasswordLabel': 'Workspace password',
      'panel.deletePasswordPlaceholder': 'Enter it if set, otherwise leave empty',
      'panel.deleteNow': 'Delete now',
      'panel.deleteInstance': 'Delete entire instance',
      'panel.deleteInstanceWarn': 'Warning: this deletes the entire instance on this drive (all workspaces, sessions, projects and deliverables). This cannot be undone!',
      'panel.deleteConfirmWord': 'confirm',
      'panel.accountLogout': 'Sign out',
      'panel.accountLogoutBody': 'Remove the copied sign-in credentials from the removable drive. Use "Copy my sign-in" again on the next open if you need the account.',
      'panel.signedOut': 'Signed out',
      'panel.stopAll': 'Stop all portable instances',
      'panel.stopAllWorking': 'Stopping…',
      'panel.stopAllDone': 'Stopped {count} portable instance(s)',
      'panel.stopAllCookiePruned': 'also cleared stale auth cookies',
      'panel.runningInstances': '{count} portable instance(s) currently running: {names}',
      'panel.rename': 'Rename',
      'panel.renameTitle': 'Rename workspace',
      'panel.renamed': 'Name updated',
      'panel.renameGo': 'Save name',
      'panel.sessionMigrate': 'Migrate sessions',
      'panel.sessionMigrateTitle': 'Migrate sessions',
      'panel.sessionMigrateBody': 'Select sessions, source and destination; logs, project files and deliverables are copied together.',
      'panel.sessionFrom': 'Source',
      'panel.sessionTo': 'Destination',
      'panel.thisWorkspace': 'This workspace',
      'panel.localWorkspace': 'This computer (local)',
      'panel.sessionSelectAll': 'Select all',
      'panel.sessionNone': 'No sessions to migrate',
      'panel.sessionMove': 'Delete from source after migrating (move, not copy)',
      'panel.sessionMigrateGo': 'Migrate selected',
      'panel.sessionMigrated': 'Migrated {count} session(s)',
      'panel.sessionMigratedDetail': 'Migrated {count} session(s): {files} project/deliverable files, {attachments} attachments, {paths} stale paths rewritten to the new folder.',
      'panel.sessionMigrateRebase': 'Project files, deliverables and attachments are copied along; stale absolute paths inside the session are rewritten to the new folder, so they still resolve on another computer.',
      'panel.backup': 'Backup & restore',
      'panel.backupTitle': 'Backup & restore',
      'panel.backupNow': 'Back up now',
      'panel.backupDone': 'Backup created',
      'panel.backupList': 'Existing backups',
      'panel.backupEmpty': 'No backups yet',
      'panel.backupOpenPath': 'Open path',
      'panel.maxBackupCount': 'Max backups to keep',
      'panel.autoBackup': 'Auto-backup before each open',
      'panel.saveSettings': 'Save settings',
      'panel.keepRunningHint': 'Keep portable instances running after the local client closes (reopen the client to stop them later)',
      'panel.settingsSaved': 'Settings saved',
      'panel.restore': 'Restore',
      'panel.restoreTo': 'Restore into',
      'panel.restorePhrase': 'Type the phrase below to confirm restore',
      'panel.restorePhraseLabel': 'Confirmation phrase',
      'panel.restorePhraseHint': 'I understand restoring will overwrite this workspace',
      'panel.restorePasswordLabel': 'Password of the overwritten workspace',
      'panel.restorePasswordPlaceholder': 'Enter it if set, otherwise leave empty',
      'panel.restoreNow': 'Restore now',
      'panel.restoreDone': 'Restore complete',
      'panel.restoreWarning': 'Restore overwrites all content of the target workspace. Proceed carefully.',
      'panel.backupKindManual': 'Manual',
      'panel.backupKindAuto': 'Auto',
      'panel.backupKindPre': 'Pre-restore',
      'panel.workspacePassword': 'Workspace password',
      'panel.workspacePasswordPlaceholder': 'Enter it if set, otherwise leave empty',
      'panel.hintLabel': 'Password hint (optional)',
      'panel.hintPlaceholder': 'A hint that jogs your memory, not the password itself',
      'panel.forgotPassword': 'Forgot password?',
      'panel.showHint': 'Password hint',
      'panel.recoveryTitle': 'Save your recovery key',
      'panel.recoveryWarn': 'This one-time recovery key is shown ONLY once. Write it down and keep it safe - you cannot view it again. Use it to reset a forgotten password.',
      'panel.recoveryCodeLabel': 'Recovery key',
      'panel.recoveryCodePlaceholder': 'e.g. K7Q2-M9XP-3RTB-WH5N',
      'panel.recoveryGotIt': 'I saved it',
      'panel.recoverTitle': 'Reset password with recovery key',
      'panel.recoverBody': 'Enter the recovery key you received when creating or changing the password. No old password needed. A fresh key is generated on success.',
      'panel.recoverGo': 'Reset password',
      'panel.recovered': 'Password reset',
      'panel.sessionVerifyTitle': 'Verify workspace password first',
      'panel.sessionVerifyBody': 'This workspace is password-protected. To protect session privacy, verify the password before entering the session migration page.',
      'panel.sessionVerifyGo': 'Verify & continue',
      'panel.sessionNoTitle': '(untitled session)',
      'panel.sessionShowUntitled': 'Show untitled sessions (hidden by default)',
      'panel.declaredPlugins': 'Declared plugins',
      'panel.declaredExpand': 'Expand',
      'panel.declaredCollapse': 'Collapse',
      'panel.declaredRemove': 'Remove from list',
      'panel.declaredRemoveTitle': 'Remove declared plugin',
      'panel.declaredRemoveBody': 'After removal, this computer will no longer prompt to install this plugin when opening the workspace. This only edits the declared list; it does not uninstall an installed plugin.',
      'panel.declaredRemoveGo': 'Remove',
      'panel.declaredRemoved': 'Removed from the declared list',
      'panel.declaredRemoveMissing': 'Remove from list & skip',
      'error.network': 'Cannot reach the DSH host. Check the page connection and try again.',
      'error.http': 'Request failed (HTTP {status}).',
      'error.unknown': 'Something went wrong. Please try again.',
    }
    // #endregion

    // #region theme tokens
    // Only host theme tokens: every surface follows light/dark switching
    // without a single literal colour.
    const T = {
      labelPrimary: 'var(--dsw-alias-label-primary)',
      labelSecondary: 'var(--dsw-alias-label-secondary)',
      labelTertiary: 'var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary))',
      bgBase: 'var(--dsw-alias-bg-base, Canvas)',
      bgLayer1: 'var(--dsw-alias-bg-layer-1, Canvas)',
      bgLayer2: 'var(--dsw-alias-bg-layer-2, Canvas)',
      border: 'var(--dsw-alias-border-l2)',
      borderL1: 'var(--dsw-alias-border-l1, var(--dsw-alias-border-l2))',
      brand: 'var(--dsw-alias-brand-primary, var(--dsw-alias-state-business-primary))',
      hoverFill: 'var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12))',
      error: 'var(--dsw-alias-state-error-primary)',
      success: 'var(--dsw-alias-state-success-primary)',
      warn: 'var(--dsw-alias-state-warn-primary, var(--dsw-alias-label-secondary))',
      business: 'var(--dsw-alias-state-business-primary, var(--dsw-alias-label-primary))',
      focusRing:
        'var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary))',
      radius: 'var(--dsw-radius-sm, 6px)',
      radiusLg: 'var(--dsw-radius-lg, 10px)',
      shadow: 'var(--dsw-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.18))',
      font: 'var(--dsw-font-family, inherit)',
      mono: 'var(--dsw-font-family-mono, ui-monospace, SFMono-Regular, Consolas, monospace)',
    }
    // #endregion

    // #region icons
    /** Inline icon; artwork is our own and sized by the caller. */
    function Icon({ size = 16 }) {
      return h(
        'svg',
        {
          viewBox: '0 0 16 16',
          width: size,
          height: size,
          'aria-hidden': 'true',
          focusable: 'false',
          style: { display: 'block' },
        },
        h('rect', {
          x: 2.2,
          y: 4.4,
          width: 11.6,
          height: 7.4,
          rx: 1.5,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.4,
        }),
        h('circle', { cx: 5.4, cy: 8.1, r: 0.9, fill: 'currentColor' }),
        h('path', {
          d: 'M7.6 8.1h4.2',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
        }),
        h('path', {
          d: 'M6 2.4h4',
          stroke: 'currentColor',
          strokeWidth: 1.3,
          strokeLinecap: 'round',
          opacity: 0.6,
        }),
      )
    }
    // #endregion

    // #region shared helpers

    /** Absolute URL of one Host route on the page's own origin. */
    function hostUrl(path) {
      return new URL(`${ROUTE_PREFIX}${path}`, window.location.href).toString()
    }

    /**
     * Identity translator used when the slot hands us no `t`.
     *
     * It must be a module-level constant: an inline arrow would be a new
     * function on every render, and any `useCallback`/`useEffect` keyed on the
     * translator would then re-run forever.
     */
    function identityTranslate(key) {
      return key
    }

    /** A translator that never throws and is stable across renders. */
    function translatorOf(t) {
      if (typeof t === 'function') return t
      try {
        const bound = window.__DSH_LOCALE_BIND__
        if (typeof bound === 'function') return bound
      } catch {
        // ignore: the fallback below is always safe.
      }
      return identityTranslate
    }

    /** A short, localizable error description for a thrown request failure. */
    function errorMessageOf(error, t) {
      if (error !== null && typeof error === 'object' && typeof error.message === 'string' && error.message.trim() !== '') {
        return serverText(error.message.trim(), t)
      }
      if (error !== null && typeof error === 'object' && typeof error.httpStatus === 'number') {
        return t('error.http', { status: error.httpStatus })
      }
      if (error instanceof TypeError) return t('error.network')
      return t('error.unknown')
    }


    /** True when the DSH UI is in English (the bound namespace translator). */
    function isEnglishUI(t) {
      try { return t('panel.title') === 'Portable Workspace' } catch { return false }
    }

    /**
     * The Host emits Chinese for thrown errors, compatibility reasons, plugin
     * hints and offline reasons: it has no UI-locale context. Translate those
     * here, at the single client boundary, so every dialog / notice is fully
     * English when the DSH UI is English. Chinese UI keeps the originals.
     * Values are either exact strings or [RegExp, replacement] pairs; the
     * replacement may use $1..$n captures. Keep this list in sync with the
     * Chinese literals in index.js and lib/*.js (see the i18n coverage test).
     */
    const HOST_TEXT_EN = [
      // ---- password / destructive confirmations (failPassword) ----
      ['工作区密码不正确。', 'Incorrect workspace password.'],
      ['来源工作区密码不正确。', 'Incorrect source workspace password.'],
      ['目标工作区密码不正确。', 'Incorrect target workspace password.'],
      ['请输入确认文字后再删除。', 'Type the confirmation phrase before deleting.'],
      ['请输入确认文字后再恢复。', 'Type the confirmation phrase before restoring.'],
      ['两次输入的新密码不一致。', 'The two new passwords do not match.'],
      ['该工作区没有设置恢复密钥。', 'This workspace has no recovery key set.'],
      ['恢复密钥不正确。', 'Incorrect recovery key.'],
      ['找不到所选备份。', 'The selected backup was not found.'],
      ['来源和目标不能是同一个工作区。', 'Source and target cannot be the same workspace.'],
      ['请至少选择一个会话。', 'Select at least one session.'],
      ['缺少来源/目标盘或工作区 id。', 'Missing source/target drive or workspace id.'],
      // ---- launch / prepareOpen messages ----
      ['没有找到本机的 DeepSeek Harness 安装目录，无法启动便携实例。', 'The local DeepSeek Harness installation was not found, so the portable instance cannot start.'],
      ['没有找到本机的 DeepSeek Harness 安装目录。', 'The local DeepSeek Harness installation was not found.'],
      ['这个工作区已经在运行。', 'This workspace is already running.'],
      ['还缺少必需的插件，请先安装。', 'Required plugins are missing. Install them first.'],
      ['有插件与本机 DSH 版本不兼容，请查看处理方案。', 'Some plugins are incompatible with the local DSH version. See the suggestions.'],
      ['有可选插件未安装。', 'Some optional plugins are not installed.'],
      ['便携实例已启动，还在等待它就绪。', 'The portable instance has started; waiting for it to become ready.'],
      // ---- request parsing / dispatch ----
      ['请求体过大', 'Request body too large'],
      ['请求体必须是 JSON 对象', 'Request body must be a JSON object'],
      ['请求体不是合法 JSON', 'Request body is not valid JSON'],
      // ---- offline reasons ----
      ['移动盘未连接', 'Drive not connected'],
      ['无法访问', 'Inaccessible'],
      [/^离线：(.+)$/, 'Offline: $1'],
      // ---- manifest defaults / misc ----
      ['未命名工作区', 'Untitled workspace'],
      ['本机缺少 tar，无法解开压缩包备份。', 'tar is missing on this computer, so the zipped backup cannot be extracted.'],
      ['没有可用的便携 profile 目录。', 'No portable profile directory is available.'],
      ['这台电脑上没有找到随 DSH 一起安装的 pnpm，无法自动安装插件。', 'pnpm bundled with DSH was not found on this computer, so plugins cannot be installed automatically.'],
      // ---- lib/compatibility.js reasons + advice ----
      [/^插件要求 DSH (.+)，但无法读取本机 DSH 版本$/, 'The plugin requires DSH $1, but the local DSH version could not be read'],
      [/^本机 DSH (.+?) 不满足插件要求 (.+)$/, 'Local DSH $1 does not meet the plugin requirement $2'],
      [/^依赖 (.+?) 版本 (.+?) 不满足 (.+)$/, 'Dependency $1 version $2 does not satisfy $3'],
      ['建议升级本机 DeepSeek Harness 到该插件支持的版本，或在工作区设置里改用兼容版本；该插件为可选，也可以跳过不安装。', 'Upgrade the local DeepSeek Harness to a version the plugin supports, or switch to a compatible version in workspace settings; this plugin is optional and can be skipped.'],
      ['建议升级本机 DeepSeek Harness 到该插件支持的版本，或在工作区设置里改用兼容版本。', 'Upgrade the local DeepSeek Harness to a version the plugin supports, or switch to a compatible version in workspace settings.'],
      // The compatibility advice is a template: its tail may be an optional-plugin
      // clause or an interpolated value. Scrub the invariant prefix too so a
      // synthesized / future variant never leaks Chinese into the dialog.
      ['建议升级本机 DeepSeek Harness 到该插件支持的版本，或在工作区设置里改用兼容版本', 'Upgrade the local DeepSeek Harness to a version the plugin supports, or switch to a compatible version in workspace settings'],
      ['；该插件为可选，也可以跳过不安装', '; this plugin is optional and can be skipped'],
      // ---- lib/names.js hints / errors ----
      [/^已把市场短名 (.+?) 解析为完整包名 (.+?)。$/, 'Resolved the market short name $1 to the full package name $2.'],
      [/^最新版 (.+?) 要求 DSH (.+?)，本机 (.+?) 不满足，已改用兼容版 (.+?)。$/, 'Latest version $1 requires DSH $2, which the local $3 does not meet; using compatible version $4 instead.'],
      [/^最新版 (.+?) 要求 DSH (.+?)，本机 (.+?) 不满足，且没有找到兼容的旧版本。$/, 'Latest version $1 requires DSH $2, which the local $3 does not meet, and no compatible older version was found.'],
      [/^npm 上没有这个包名。.*$/, 'This package name does not exist on npm. The market shows short names; the real package name usually has an author prefix (for example dsh-web-all is @linxin666/dsh-web-all, modlens is @liustack/modlens). Enter the full package name.'],
      // ---- templated errors from index.js / lib/workspace.js ----
      [/^找不到工作区：(.+)$/, 'Workspace not found: $1'],
      [/^缺少字段：(.+)$/, 'Missing field: $1'],
      [/^没有这个接口：(.+)$/, 'Unknown endpoint: $1'],
      [/^本盘已有同名工作区：(.+)$/, 'A workspace with this name already exists on this drive: $1'],
      [/^目标盘已有同 id 的工作区：(.+)$/, 'A workspace with the same id already exists on the target drive: $1'],
      ['源盘和目标盘相同，无需迁移', 'Source and target drives are the same; nothing to migrate'],
      [/^找不到移动工作区根目录：(.+)$/, 'Portable workspace root not found: $1'],
    ]

    /** Exact-string rules, longest first, so a longer phrase is not mangled
     *  by a shorter one contained inside it. */
    const HOST_TEXT_EXACT = HOST_TEXT_EN.filter((r) => typeof r[0] === 'string')
      .slice().sort((a, b) => b[0].length - a[0].length)

    function translateEmbedded(value) {
      let out = value
      for (const [from, to] of HOST_TEXT_EXACT) {
        if (out.includes(from)) out = out.split(from).join(to)
      }
      return out
    }

    /** Translate one Host-emitted Chinese string when the UI is English.
     *  A templated Host string can contain another known Chinese phrase in
     *  its captured tail (e.g. "离线：移动盘未连接"), so after a regex hit we
     *  scrub any remaining exact phrases too, leaving no UI text in Chinese. */
    function serverText(text, t) {
      const str = String(text ?? '')
      if (str === '' || !isEnglishUI(t)) return str
      for (const rule of HOST_TEXT_EN) {
        if (typeof rule[0] === 'string') {
          if (str === rule[0]) return rule[1]
        } else if (rule[0].test(str)) {
          return translateEmbedded(str.replace(rule[0], rule[1]))
        }
      }
      return translateEmbedded(str)
    }

    /** A failure carrying either a Host payload or a transport status. */
    function requestFailure(payload, status) {
      const failure = new Error(
        payload !== null && typeof payload === 'object' && typeof payload.message === 'string'
          ? payload.message
          : `HTTP ${status}`,
      )
      failure.code = payload !== null && typeof payload === 'object' && typeof payload.code === 'string' ? payload.code : ''
      failure.httpStatus = status
      return failure
    }

    /**
     * POST one JSON body to a Host route and return its payload.
     * `timeoutMs` is optional: scanning/state calls pass it so a wedged Host
     * can never leave the panel stuck on "scanning" forever.
     */
    async function request(path, body, timeoutMs) {
      const controller = typeof timeoutMs === 'number' && typeof AbortController === 'function'
        ? new AbortController()
        : undefined
      const timer = controller === undefined ? undefined : window.setTimeout(() => controller.abort(), timeoutMs)
      let response
      try {
        response = await fetch(hostUrl(path), {
          method: body === undefined ? 'GET' : 'POST',
          headers: body === undefined ? { accept: 'application/json' } : { 'content-type': 'application/json' },
          body: body === undefined ? undefined : JSON.stringify(body),
          credentials: 'same-origin',
          cache: 'no-store',
          signal: controller?.signal,
        })
      } catch (error) {
        if (controller?.signal.aborted === true) {
          const failure = new Error('request timed out')
          failure.code = 'timeout'
          throw failure
        }
        throw error
      } finally {
        if (timer !== undefined) window.clearTimeout(timer)
      }
      const text = await response.text()
      let payload
      try {
        payload = text === '' ? {} : JSON.parse(text)
      } catch {
        payload = {}
      }
      if (!response.ok) throw requestFailure(payload, response.status)
      return payload
    }

    /** Format a byte count the way a disk shows free space. */
    function formatBytes(value) {
      if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return ''
      const units = ['B', 'KB', 'MB', 'GB', 'TB']
      let size = value
      let index = 0
      while (size >= 1024 && index < units.length - 1) {
        size /= 1024
        index += 1
      }
      return `${size >= 100 || index === 0 ? Math.round(size) : size.toFixed(1)} ${units[index]}`
    }

    /** Focus/escape handling shared by the small modal below. */
    function useModal(onClose) {
      const ref = React.useRef(null)
      React.useEffect(() => {
        const previous = document.activeElement
        const timer = window.setTimeout(() => {
          const node = ref.current
          const target = node === null ? null : node.querySelector('[data-autofocus="true"]')
          if (target !== null && typeof target.focus === 'function') target.focus()
          else if (node !== null && typeof node.focus === 'function') node.focus()
        }, 0)
        const onKey = (event) => {
          if (event.key === 'Escape') {
            event.stopPropagation()
            onClose()
          }
        }
        window.addEventListener('keydown', onKey, true)
        return () => {
          window.clearTimeout(timer)
          window.removeEventListener('keydown', onKey, true)
          if (previous !== null && typeof previous.focus === 'function') previous.focus()
        }
      }, [onClose])
      return ref
    }

    /** A centred modal built from host-looking parts. */
    function Modal({ title, children, footer, onClose, width = 420 }) {
      const ref = useModal(onClose)
      return h(
        'div',
        {
          style: {
            position: 'fixed',
            inset: 0,
            zIndex: 2147483000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0, 0, 0, 0.32)',
          },
          onMouseDown: (event) => {
            if (event.target === event.currentTarget) onClose()
          },
        },
        h(
          'div',
          {
            ref,
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': title,
            tabIndex: -1,
            style: {
              width: Math.max(280, Math.min(width, window.innerWidth - 32)),
              maxHeight: '80vh',
              overflow: 'auto',
              boxSizing: 'border-box',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              background: T.bgLayer1,
              border: `0.5px solid ${T.border}`,
              borderRadius: T.radiusLg,
              boxShadow: T.shadow,
              color: T.labelPrimary,
              font: `13px/20px ${T.font}`,
            },
          },
          h('div', { style: { fontSize: 15, fontWeight: 600 } }, title),
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } }, children),
          footer === undefined ? null : h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: 8 } }, footer),
        ),
      )
    }

    /** One button in the host's own shape. */
    function Button({ children, onClick, kind = 'default', disabled = false, title, type = 'button' }) {
      const [hovered, setHovered] = React.useState(false)
      const [focused, setFocused] = React.useState(false)
      const primary = kind === 'primary'
      const danger = kind === 'danger'
      const background = disabled
        ? T.bgLayer2
        : primary
          ? T.brand
          : hovered
            ? T.hoverFill
            : 'transparent'
      const color = disabled
        ? T.labelTertiary
        : primary
          ? 'var(--dsw-alias-bg-base, #fff)'
          : danger
            ? T.error
            : T.labelPrimary
      return h(
        'button',
        {
          type,
          title,
          disabled,
          onClick,
          onMouseEnter: () => setHovered(true),
          onMouseLeave: () => setHovered(false),
          onFocus: () => setFocused(true),
          onBlur: () => setFocused(false),
          style: {
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            height: 28,
            padding: '0 12px',
            border: primary ? 'none' : `0.5px solid ${T.border}`,
            borderRadius: T.radius,
            background,
            color,
            cursor: disabled ? 'not-allowed' : 'pointer',
            outline: focused ? T.focusRing : 'none',
            outlineOffset: 1,
            font: `13px/20px ${T.font}`,
            whiteSpace: 'nowrap',
          },
        },
        children,
      )
    }

    /** One text input in the host's own shape. */
    function TextField({ value, onChange, placeholder, type = 'text', autoFocus = false, onEnter }) {
      const [focused, setFocused] = React.useState(false)
      return h('input', {
        type,
        value,
        placeholder,
        'data-autofocus': autoFocus ? 'true' : undefined,
        onChange: (event) => onChange(event.target.value),
        onFocus: () => setFocused(true),
        onBlur: () => setFocused(false),
        onKeyDown: (event) => {
          if (event.key === 'Enter' && typeof onEnter === 'function') onEnter()
        },
        style: {
          height: 30,
          width: '100%',
          boxSizing: 'border-box',
          padding: '0 10px',
          border: `0.5px solid ${focused ? T.brand : T.border}`,
          borderRadius: T.radius,
          background: T.bgBase,
          color: T.labelPrimary,
          outline: 'none',
          font: `13px/20px ${T.font}`,
        },
      })
    }

    /** Small eye icon, drawn by us. `open=false` adds the "hidden" slash. */
    function EyeIcon({ open = true, size = 15 }) {
      return h(
        'svg',
        {
          viewBox: '0 0 16 16',
          width: size,
          height: size,
          'aria-hidden': 'true',
          focusable: 'false',
          style: { display: 'block' },
        },
        h('path', {
          d: 'M1.2 8s2.4-4.1 6.8-4.1S14.8 8 14.8 8s-2.4 4.1-6.8 4.1S1.2 8 1.2 8z',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinejoin: 'round',
        }),
        h('circle', { cx: 8, cy: 8, r: 2, fill: 'none', stroke: 'currentColor', strokeWidth: 1.2 }),
        open
          ? null
          : h('path', {
              d: 'M2.6 13.4 13.4 2.6',
              stroke: 'currentColor',
              strokeWidth: 1.4,
              strokeLinecap: 'round',
            }),
      )
    }

    /** Password input with a little eye button that reveals the value in plaintext. */
    function PasswordField({ t, value, onChange, placeholder, autoFocus = false, onEnter }) {
      const [visible, setVisible] = React.useState(false)
      const [focused, setFocused] = React.useState(false)
      return h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            height: 30,
            width: '100%',
            boxSizing: 'border-box',
            border: `0.5px solid ${focused ? T.brand : T.border}`,
            borderRadius: T.radius,
            background: T.bgBase,
          },
        },
        h('input', {
          type: visible ? 'text' : 'password',
          value,
          placeholder,
          'data-autofocus': autoFocus ? 'true' : undefined,
          onChange: (event) => onChange(event.target.value),
          onFocus: () => setFocused(true),
          onBlur: () => setFocused(false),
          onKeyDown: (event) => {
            if (event.key === 'Enter' && typeof onEnter === 'function') onEnter()
          },
          style: {
            flex: 1,
            minWidth: 0,
            height: '100%',
            boxSizing: 'border-box',
            padding: '0 10px',
            border: 'none',
            background: 'transparent',
            color: T.labelPrimary,
            outline: 'none',
            font: `13px/20px ${T.font}`,
          },
        }),
        h(
          'button',
          {
            type: 'button',
            title: visible ? t('panel.hidePassword') : t('panel.showPassword'),
            'aria-label': visible ? t('panel.hidePassword') : t('panel.showPassword'),
            'aria-pressed': visible ? 'true' : 'false',
            onClick: () => setVisible(!visible),
            style: {
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 30,
              height: '100%',
              flex: '0 0 30px',
              border: 'none',
              borderLeft: `0.5px solid ${T.border}`,
              background: 'transparent',
              color: T.labelSecondary,
              cursor: 'pointer',
              padding: 0,
            },
          },
          h(EyeIcon, { open: visible }),
        ),
      )
    }

    /** One labelled field. */
    function Field({ label, children }) {
      return h(
        'label',
        { style: { display: 'flex', flexDirection: 'column', gap: 4, color: T.labelSecondary, fontSize: 12 } },
        label,
        children,
      )
    }

    /**
     * Folder-exclusion picker for session migration. `value` is an array of
     * folder names to skip; recommended presets are toggleable and extra names
     * can be typed (comma separated).
     */
    const EXCLUDE_PRESETS = ['node_modules', '.git', '.tmp', '.cache', '__pycache__', '.venv', 'venv', '.idea', '.vscode', 'dist', 'build', '.next', 'target']
    function ExcludePicker({ t, value, onChange }) {
      const picked = Array.isArray(value) ? value : []
      const [custom, setCustom] = React.useState('')
      const toggle = (name) => {
        const lower = name.toLowerCase()
        onChange(picked.includes(lower) ? picked.filter((x) => x !== lower) : [...picked, lower])
      }
      const addCustom = () => {
        const parts = custom.split(/[,\n]/).map((s) => s.trim().replace(/[\\/]+$/, '')).filter((s) => s !== '')
        if (parts.length === 0) return
        onChange([...new Set([...picked, ...parts.map((s) => s.toLowerCase())])])
        setCustom('')
      }
      return h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
        h('div', { style: { fontSize: 11, color: T.labelTertiary } }, t('panel.excludeHint')),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
          EXCLUDE_PRESETS.map((name) => h('label', {
            key: name,
            style: { display: 'inline-flex', gap: 4, alignItems: 'center', fontSize: 11, color: T.labelSecondary, border: '0.5px solid ' + T.border, borderRadius: T.radius, padding: '2px 6px' },
          },
            h('input', { type: 'checkbox', checked: picked.includes(name.toLowerCase()), onChange: () => toggle(name) }),
            name,
          )),
        ),
        h('div', { style: { display: 'flex', gap: 6 } },
          h(TextField, { value: custom, onChange: setCustom, placeholder: t('panel.excludeCustomPlaceholder'), onEnter: addCustom }),
          h(Button, { onClick: addCustom, disabled: custom.trim() === '' }, t('panel.excludeAdd')),
        ),
        picked.length > 0
          ? h('div', { style: { fontSize: 11, color: T.labelSecondary } }, t('panel.excludeCurrent') + ': ' + picked.join('、'))
          : h('div', { style: { fontSize: 11, color: T.labelTertiary } }, t('panel.excludeNone')),
      )
    }

    /** A small pill used for state (running, offline, locked…). */
    function Badge({ children, tone = 'neutral' }) {
      const color = tone === 'error' ? T.error : tone === 'success' ? T.success : tone === 'warn' ? T.warn : T.labelSecondary
      const background =
        tone === 'error'
          ? 'color-mix(in srgb, var(--dsw-alias-state-error-primary) 14%, transparent)'
          : tone === 'success'
            ? 'color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent)'
            : T.bgLayer2
      return h(
        'span',
        {
          style: {
            display: 'inline-flex',
            alignItems: 'center',
            height: 18,
            padding: '0 7px',
            borderRadius: 999,
            background,
            color,
            font: `11px/18px ${T.font}`,
            whiteSpace: 'nowrap',
          },
        },
        children,
      )
    }
    // #endregion

    // #region panels

    /**
     * The page behind the sidebar row: volumes on this machine, their
     * workspaces, and the actions on one workspace.
     */
    function WorkspacePanel(props) {
      const t = translatorOf(props.t)
      // The slot may hand us a freshly bound translator on every render, so the
      // callbacks below read it through a ref instead of depending on it. Keying
      // an effect on the translator identity would refetch forever.
      const tRef = React.useRef(t)
      tRef.current = t
      // A duplicate mount (HMR / plugin reload) must never fan out two state
      // polls, and one pending poll must never be stacked on by a re-render.
      const loadInFlight = React.useRef(false)
      const mounted = React.useRef(true)
      const [data, setData] = React.useState(null)
      const [error, setError] = React.useState('')
      const [busy, setBusy] = React.useState('')
      const [notice, setNotice] = React.useState('')
      const [dialog, setDialog] = React.useState(null)
      const [showCreate, setShowCreate] = React.useState(false)

      const load = React.useCallback(
        async (viaScan = false) => {
          if (loadInFlight.current === true) return
          loadInFlight.current = true
          setBusy(viaScan ? 'scan' : 'state')
          setError('')
          try {
            const payload = viaScan
              ? await request('/scan', {}, 30000)
              : await request('/state', undefined, 30000)
            if (mounted.current === true) setData(payload)
          } catch (failure) {
            if (mounted.current === true) setError(errorMessageOf(failure, tRef.current))
          } finally {
            loadInFlight.current = false
            if (mounted.current === true) setBusy('')
          }
        },
        [],
      )

      React.useEffect(() => {
        mounted.current = true
        void load(false)
        return () => {
          mounted.current = false
        }
      }, [load])

      /** Run one action with a busy label and a uniform failure surface. */
      const run = React.useCallback(
        async (label, action) => {
          setBusy(label)
          setError('')
          try {
            const result = await action()
            return result
          } catch (failure) {
            setError(errorMessageOf(failure, tRef.current))
            return undefined
          } finally {
            setBusy('')
          }
        },
        [],
      )

      /**
       * Open one workspace: unlock when needed, then report the launch.
       *
       * `skipMissingPlugins` is the explicit "open anyway" escape hatch from the
       * plugin dialog. Keep the password with the dialog state: after an install
       * the workspace is re-opened automatically, and replaying an empty
       * password would make the Host ask for it a second time.
       *
       * `portChange` is `{ port }` for the "更换端口" button: `port` is a number,
       * or `null` to go back to auto-assign. Omitted on a plain open, so the
       * Host keeps whatever port the workspace already saved.
       */
      const openWorkspace = React.useCallback(
        async (volume, workspace, password, skipMissingPlugins, portChange) => {
          const payload = {
            root: volume.root,
            id: workspace.id,
            password: password ?? '',
            skipMissingPlugins: skipMissingPlugins === true,
          }
          if (portChange !== undefined) payload.port = portChange.port
          const result = await run('open', () => request('/open', payload))
          if (result === undefined) return
          if (result.ok !== true) {
            if (result.stage === 'password') {
              setDialog({ kind: 'password', volume, workspace, message: serverText(result.message ?? '', tRef.current), hint: workspace.passwordHint ?? '' })
              return
            }
            if (result.stage === 'plugins') {
              setDialog({
                kind: 'plugins',
                volume,
                workspace,
                password: password ?? '',
                missing: result.missing ?? [],
                optional: result.optionalMissing ?? [],
                conflicts: result.conflicts ?? [],
              })
              return
            }
            if (result.stage === 'port-busy' || result.stage === 'port-invalid') {
              // The port box keeps its own error line: report the reason back to
              // it instead of painting the panel-level error strip behind the
              // dialog.
              if (portChange !== undefined) return result
              // A plain open whose SAVED port is taken: open the launch dialog
              // anyway with the saved number pre-filled and the reason under it,
              // so the fix is one edit away instead of hidden behind a strip.
              setDialog({
                kind: 'launched',
                volume,
                workspace,
                url: '',
                port: Number.isInteger(result.port) ? result.port : (workspace.port ?? null),
                portError: serverText(result.message ?? '', tRef.current) || tRef.current('panel.portBusy'),
                password: password ?? '',
              })
              return result
            }
            setError(serverText(result.message ?? '', tRef.current) || tRef.current('error.unknown'))
            return
          }
          if (result.stage === 'port-same') {
            // Nothing was restarted; keep the current address on screen.
            setDialog((previous) =>
              previous === null || previous.kind !== 'launched'
                ? previous
                : { ...previous, url: result.url !== undefined && result.url !== '' ? result.url : previous.url, portError: '' },
            )
            return result
          }
          if (result.stage === 'launched' || result.stage === 'running') {
            setDialog({ kind: 'launched', volume, workspace, url: result.url ?? '', port: result.port ?? null, password: password ?? '' })
          } else {
            setNotice(serverText(result.message ?? '', tRef.current))
            setDialog({ kind: 'launched', volume, workspace, url: result.url ?? '', port: result.port ?? null, pending: true, password: password ?? '' })
          }
          await load(false)
          return result
        },
        [run, load],
      )

      /**
       * Ask for a password before the first open, and after any re-plug.
       * A running instance only bypasses the dialog when this Host session
       * still holds the unlock (see /state -> unlocked).
       */
      const beginOpen = React.useCallback(
        (volume, workspace) => {
          if (workspace.running === true && workspace.unlocked === true) {
            setDialog({ kind: 'launched', volume, workspace, url: workspace.url ?? '', port: workspace.port ?? null, password: '' })
            return
          }
          if (workspace.passwordProtected === true) {
            setDialog({ kind: 'password', volume, workspace, message: '', hint: workspace.passwordHint ?? '' })
            return
          }
          void openWorkspace(volume, workspace, '')
        },
        [openWorkspace],
      )

      /** Delete a workspace after the typed-phrase + password dialog. */
      /** Delete the ENTIRE portable instance (root) and rescan. */
      const deleteWorkspace = React.useCallback(
        async (volume, workspace, confirmPhrase, password) => {
          const result = await run('root/delete', () =>
            request('/root/delete', {
              root: volume.root,
              confirmPhrase,
              password: password ?? '',
            }),
          )
          if (result !== undefined) {
            setNotice(tRef.current('panel.delete'))
            // Re-scan so the removed root/instance disappears from the list.
            await load(true)
          }
        },
        [run, load],
      )

      /** Delete an entire root instance from the volume-card button (0 workspaces allowed). */
      const deleteRootInstance = React.useCallback(
        async (volume, confirmPhrase) => {
          const result = await run('root/delete', () =>
            request('/root/delete', { root: volume.root, confirmPhrase }),
          )
          if (result !== undefined) {
            setNotice(tRef.current('panel.delete'))
            await load(true)
          }
        },
        [run, load],
      )

      /** Log out: stop the instance, drop the unlock, refresh the list. */
      const logout = React.useCallback(
        async (volume, workspace) => {
          const result = await run('logout', () => request('/logout', { root: volume.root, id: workspace.id }))
          if (result !== undefined) {
            setNotice(tRef.current('panel.logoutDone'))
            await load(false)
          }
        },
        [run, load],
      )

      /** Stop one workspace's portable instance without touching the others.
       *  Uses the long-standing /logout route (which already stops exactly one
       *  instance and clears its unlock) so the button works even before the
       *  Host process is restarted to pick up the newer /stop route. */
      const stopInstance = React.useCallback(
        async (volume, workspace) => {
          const result = await run('stop', () => request('/logout', { root: volume.root, id: workspace.id }))
          if (result !== undefined) {
            setNotice(tRef.current('panel.instanceStopped'))
            await load(false)
          }
        },
        [run, load],
      )

      /** Remove an offline drive from the local roots list. */
      const forgetOfflineRoot = React.useCallback(
        async (root) => {
          const result = await run('root/forget', () => request('/root/forget', { root }))
          if (result !== undefined) {
            setNotice(tRef.current('panel.offlineRemoved'))
            await load(false)
          }
        },
        [run, load],
      )

      /** Change the workspace password (old / new / confirm). */
      const changePassword = React.useCallback(
        async (volume, workspace, oldPassword, newPassword, confirmPassword, hint) => {
          const result = await run('password/change', () =>
            request('/password/change', {
              root: volume.root,
              id: workspace.id,
              oldPassword,
              newPassword,
              confirmPassword,
              hint,
            }),
          )
          if (result !== undefined && result.ok === true) {
            await load(false)
          }
          return result
        },
        [run, load],
      )

      /** Add a plugin spec to the portable profile on this volume. */
      const addPlugin = React.useCallback(
        async (volume, workspace, spec, optional, password) => {
          const result = await run('plugins/add', () =>
            request('/plugins/add', {
              root: volume.root,
              id: workspace.id,
              spec,
              optional: optional === true,
              password,
            }, 300000),
          )
          if (result !== undefined && result.ok === true) {
            const detail = Array.isArray(result.hints) && result.hints.length > 0
              ? ` (${result.hints.map((x) => serverText(x, tRef.current)).join(' ')})`
              : ''
            setNotice(`${tRef.current('panel.pluginAdded')} ${result.name ?? spec}${detail}`)
            await load(false)
          } else if (result !== undefined && result.ok === false) {
            const tail = serverText(String(result.output ?? '').split('\n').filter(Boolean).slice(-3).join(' '), tRef.current)
            setError(tail || tRef.current('error.unknown'))
          }
          return result
        },
        [run, load],
      )

      /** List third-party plugins installed in the local client profile. */
      const listLocalPlugins = React.useCallback(
        async () => {
          const result = await run('plugins/local/list', () => request('/plugins/local/list', {}, 30000))
          return result
        },
        [run],
      )

      /** Migrate selected local plugins into a portable instance, optionally auto-starting it. */
      const migratePlugins = React.useCallback(
        async (volume, workspace, plugins, autoStart, password) => {
          const result = await run('plugins/migrate', () =>
            request('/plugins/migrate', {
              root: volume.root,
              id: workspace.id,
              plugins,
              autoStart: autoStart === true,
              password,
            }, 300000),
          )
          if (result !== undefined && result.ok === true) {
            setNotice(`${tRef.current('panel.pluginsMigrated')} ${(result.installed ?? []).join('、')}`)
            await load(false)
          } else if (result !== undefined && result.ok === false) {
            const tail = serverText(String(result.output ?? '').split('\n').filter(Boolean).slice(-3).join(' '), tRef.current)
            setError(tail || tRef.current('error.unknown'))
          }
          return result
        },
        [run, load],
      )

      /** Remove the copied account credentials from the portable home. */
      const accountLogout = React.useCallback(
        async (volume) => {
          const result = await run('account/logout', () => request('/account/logout', { root: volume.root }))
          if (result !== undefined) {
            setNotice(tRef.current('panel.signedOut'))
            await load(false)
          }
        },
        [run, load],
      )

      /** Stop every detached portable instance (the pre-upgrade escape hatch). */
      const stopAll = React.useCallback(
        async () => {
          const result = await run('stop-all', () => request('/stop-all', {}))
          if (result !== undefined) {
            let message = tRef.current('panel.stopAllDone', { count: result.killed ?? 0 })
            if (result.cookiePrune?.ok === true) {
              message += ' · ' + tRef.current('panel.stopAllCookiePruned')
            }
            setNotice(message)
            await load(false)
          }
        },
        [run, load],
      )

      const heading = h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
        h('div', { style: { fontSize: 18, fontWeight: 600, color: T.labelPrimary } }, t('panel.title')),
        h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.subtitle')),
      )

      const toolbar = h(
        'div',
        { style: { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' } },
        h(Button, { onClick: () => void load(true), disabled: busy === 'scan' }, busy === 'scan' ? t('panel.scanning') : t('panel.scan')),
        h(Button, { onClick: () => setShowCreate(true), kind: 'primary' }, t('panel.createInstance')),
        h(Button, { onClick: () => void stopAll(), disabled: busy !== '' }, busy === 'stop-all' ? t('panel.stopAllWorking') : t('panel.stopAll')),
        data === null
          ? null
          : h(
              'span',
              { style: { marginLeft: 'auto', fontSize: 11, color: T.labelTertiary } },
              // Which host build and which copy of THIS bundle are running.
              // Printing both is the fastest way to tell a stale in-memory
              // load (panel still on the previous version) from a regression.
              [
                data.dshVersion === '' || data.dshVersion === undefined
                  ? null
                  : `${t('panel.dshVersion')} ${data.dshVersion}`,
                data.pluginVersion === '' || data.pluginVersion === undefined
                  ? null
                  : `${t('panel.pluginVersion')} ${data.pluginVersion}`,
              ].filter((part) => part !== null).join('  ·  '),
            ),
      )

      const volumes = data === null ? [] : data.volumes ?? []
      const offline = data === null ? [] : data.offline ?? []

      const volumeCards = volumes.map((volume) =>
        h(
          'section',
          {
            key: volume.root,
            style: {
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              padding: 14,
              border: `0.5px solid ${T.border}`,
              borderRadius: T.radiusLg,
              background: T.bgLayer1,
            },
          },
          h(
            'div',
            { style: { display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' } },
            h('div', { style: { fontSize: 13, fontWeight: 600, fontFamily: T.mono } }, volume.root),
            h(Badge, { tone: 'neutral' }, t('panel.volumeCount', { count: volume.workspaces.length })),
            volume.space === undefined
              ? null
              : h(
                  'span',
                  { style: { fontSize: 11, color: T.labelTertiary } },
                  `${t('panel.free')} ${formatBytes(volume.space.free)}`,
                ),
            h(
              'div',
              { style: { marginLeft: 'auto' } },
              h(Button, {
                kind: 'danger',
                onClick: () => setDialog({ kind: 'deleteRoot', volume }),
                disabled: busy !== '',
                title: t('panel.deleteInstanceWarn'),
              }, t('panel.deleteInstance')),
            ),
          ),
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 11 } },
            volume.account === undefined
              ? null
              : volume.account.portableSignedIn
                ? h(Badge, { tone: 'success' }, t('panel.accountReady'))
                : h(
                    'span',
                    { style: { color: T.labelTertiary } },
                    volume.account.localPresent ? t('panel.accountMissing') : t('panel.accountNoLocal'),
                  ),
            volume.account === undefined || volume.account.portableSignedIn || !volume.account.localPresent
              ? null
              : h(
                  Button,
                  {
                    onClick: () =>
                      setDialog({ kind: 'account', volume, message: '' }),
                  },
                  t('panel.accountImport'),
                ),
            volume.account !== undefined && volume.account.portableSignedIn === true
              ? h(Button, { onClick: () => setDialog({ kind: 'accountLogout', volume }) }, t('panel.accountLogout'))
              : null,
          ),
          volume.workspaces.length === 0
            ? h('div', { style: { fontSize: 12, color: T.labelTertiary } }, t('panel.noWorkspace'))            : h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
                volume.workspaces.map((workspace) =>
                  h(
                    'div',
                    {
                      key: workspace.id,
                      style: {
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                        padding: '10px 12px',
                        border: `0.5px solid ${T.borderL1}`,
                        borderRadius: T.radius,
                        background: T.bgBase,
                      },
                    },
                    h(
                      'div',
                      { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } },
                      h('div', { style: { fontSize: 13, fontWeight: 600 } }, workspace.name),
                      workspace.running
                        ? h(Badge, { tone: 'success' }, t('panel.running'))
                        : h(Badge, { tone: 'neutral' }, t('panel.stopped')),
                      workspace.passwordProtected
                        ? h(Badge, { tone: 'warn' }, t('panel.locked'))
                        : h(Badge, { tone: 'neutral' }, t('panel.unlocked')),
                      workspace.passwordProtected && workspace.unlocked === true
                        ? h(Badge, { tone: 'success' }, t('panel.unlockedBadge'))
                        : null,
                      workspace.reachable === false ? h(Badge, { tone: 'error' }, t('panel.offline')) : null,
                      h(
                        'div',
                        { style: { marginLeft: 'auto', display: 'flex', gap: 6, flexWrap: 'wrap' } },
                        h(
                          Button,
                          { kind: 'primary', onClick: () => beginOpen(volume, workspace), disabled: busy === 'open' },
                          busy === 'open' ? t('panel.opening') : t('panel.open'),
                        ),
                        workspace.running === true
                          ? h(Button, { onClick: () => void stopInstance(volume, workspace), disabled: busy !== '' }, t('panel.stopInstance'))
                          : null,
                        workspace.passwordProtected && workspace.unlocked === true
                          ? h(Button, { onClick: () => void logout(volume, workspace), disabled: busy !== '' }, t('panel.logout'))
                          : null,
                        h(Button, { onClick: () => setDialog({ kind: 'changePassword', volume, workspace }) }, t('panel.changePassword')),
                        h(Button, { onClick: () => setDialog({ kind: 'addPlugin', volume, workspace }) }, t('panel.addPlugin')),
                        h(
                          Button,
                          {
                            kind: 'primary',
                            onClick: () => setDialog({ kind: 'unifiedMigrate', volume, workspace, toRoot: '', move: false }),
                          },
                          t('panel.unifiedMigrate'),
                        ),
                        h(
                          Button,
                          {
                            onClick: () =>
                              setDialog({ kind: 'migrate', volume, workspace, toRoot: '', move: false }),
                          },
                          t('panel.migrate'),
                        ),
                        h(Button, { onClick: () => setDialog({ kind: 'rename', volume, workspace }) }, t('panel.rename')),
                        h(Button, { onClick: () => setDialog({ kind: 'backup', volume, workspace }) }, t('panel.backup')),
                      ),
                    ),
                    h(
                      'div',
                      { style: { fontSize: 11, color: T.labelTertiary, fontFamily: T.mono, wordBreak: 'break-all' } },
                      `${t('panel.projectDir')}: ${workspace.projectDir}`,
                    ),
                    h(DeclaredPlugins, {
                      key: 'declared',
                      t,
                      plugins: workspace.plugins,
                      onRemove: (entry) => setDialog({ kind: 'removeDeclared', volume, workspace, entry }),
                    }),
                  ),
                ),
              ),
        ),
      )

      const offlineCards =
        offline.length === 0
          ? null
          : h(
              'section',
              { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
              h('div', { style: { fontSize: 12, fontWeight: 600, color: T.labelSecondary } }, t('panel.offlineTitle')),
              offline.map((entry) =>
                h(
                  'div',
                  {
                    key: entry.root,
                    style: {
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 12px',
                      border: `0.5px solid ${T.borderL1}`,
                      borderRadius: T.radius,
                      background: T.bgLayer1,
                      color: T.labelSecondary,
                    },
                  },
                  h(Badge, { tone: 'error' }, t('panel.offline')),
                  h('span', { style: { fontFamily: T.mono, fontSize: 12 } }, entry.root),
                  h('span', { style: { marginLeft: 'auto', fontSize: 11, color: T.labelTertiary } }, serverText(entry.reason, t)),
                  h(Button, {
                    onClick: () => void forgetOfflineRoot(entry.root),
                    disabled: busy !== '',
                    title: t('panel.offlineRemoveHint'),
                  }, t('panel.offlineRemove')),
                ),
              ),
            )

      return h(
        'div',
        {
          style: {
            height: '100%',
            overflow: 'auto',
            boxSizing: 'border-box',
            padding: '20px 22px 32px',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            background: T.bgBase,
            color: T.labelPrimary,
            font: `13px/20px ${T.font}`,
          },
        },
        heading,
        toolbar,
        data !== null && (data.runningInstances ?? []).length > 0
          ? h(
              'div',
              {
                style: {
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  padding: '10px 12px',
                  border: `0.5px solid ${T.borderL1}`,
                  borderRadius: T.radius,
                  background: T.bgLayer2,
                  fontSize: 12,
                },
              },
              h(
                'div',
                { style: { color: T.labelSecondary } },
                t('panel.runningInstances', {
                  count: (data.runningInstances ?? []).length,
                  names: (data.runningInstances ?? []).join('、'),
                }),
              ),
            )
          : null,
        error === '' ? null : h('div', { style: { color: T.error, fontSize: 12 } }, error),
        notice === '' ? null : h('div', { style: { color: T.success, fontSize: 12 } }, notice),
        busy === 'state' && data === null
          ? h('div', { style: { fontSize: 12, color: T.labelTertiary } }, t('panel.scanning'))
          : volumes.length === 0
            ? h('div', { style: { fontSize: 12, color: T.labelSecondary, padding: '18px 0' } }, t('panel.empty'))
            : h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } }, volumeCards),
        offlineCards,
        h('div', { style: { fontSize: 11, color: T.labelTertiary, marginTop: 'auto' } }, t('panel.refreshHint')),

        showCreate
          ? h(CreateDialog, {
              t,
              fixedRoot: undefined,
              defaultRoot: volumes[0]?.root ?? '',
              defaultName: t('panel.defaultWorkspaceName'),
              onClose: () => setShowCreate(false),
              onSubmit: async (values) => {
                const volumes0 = volumes
                const root = values.root !== '' ? values.root : volumes0[0]?.root ?? ''
                if (root === '') {
                  setError(t('panel.empty'))
                  return false
                }
                const result = await run('create', () =>
                  request('/create', {
                    root,
                    name: values.name,
                    password: values.password,
                    notes: values.notes,
                  }),
                )
                if (result === undefined) return false
                // Make the new root discoverable immediately, even on an older
                // Host whose /create does not remember roots yet. /root/init is
                // a long-standing route that writes the root into the index.
                await request('/root/init', { root }).catch(() => undefined)
                setShowCreate(false)
                setNotice(`${t('panel.createTitle')} ✓ ${result.name}`)
                // Scan (not just /state) so the freshly indexed root + its new
                // workspace show up in the list right away.
                await load(true)
                return true
              },
            })
          : null,

        dialog === null
          ? null
          : dialog.kind === 'account'
            ? h(AccountDialog, {
                t,
                volume: dialog.volume,
                onClose: () => setDialog(null),
                onSubmit: async () => {
                  const current = dialog
                  const result = await run('account', () =>
                    request('/account/import', { root: current.volume.root, overwrite: true }),
                  )
                  if (result === undefined) return false
                  setDialog(null)
                  setNotice(`${t('panel.accountImported')} ✓ ${(result.copied ?? []).join(', ') || '—'}`)
                  await load(false)
                  return true
                },
              })
            : dialog.kind === 'accountLogout'
              ? h(ConfirmDialog, {
                  t,
                  title: t('panel.accountLogout'),
                  body: t('panel.accountLogoutBody'),
                  confirmLabel: t('panel.accountLogout'),
                  danger: true,
                  onClose: () => setDialog(null),
                  onConfirm: async () => {
                    const current = dialog
                    setDialog(null)
                    await accountLogout(current.volume)
                  },
                })
            : dialog.kind === 'changePassword'
              ? h(ChangePasswordDialog, {
                  t,
                  workspace: dialog.workspace,
                  busy: busy === 'password/change',
                  onClose: () => setDialog(null),
                  onSubmit: async (oldPassword, newPassword, confirmPassword, hint) => {
                    const current = dialog
                    const result = await changePassword(current.volume, current.workspace, oldPassword, newPassword, confirmPassword, hint)
                    if (result !== undefined && result.ok === true) {
                      if (result.recoveryCode) setDialog({ kind: 'recovery', code: result.recoveryCode, hint: result.passwordHint ?? '' })
                      else setDialog(null)
                    }
                  },
                })
            : dialog.kind === 'addPlugin'
              ? h(AddPluginDialog, {
                  t,
                  workspace: dialog.workspace,
                  busy: busy === 'plugins/add',
                  onClose: () => setDialog(null),
                  onSubmit: async (spec, optional, password) => {
                    const current = dialog
                    const result = await addPlugin(current.volume, current.workspace, spec, optional, password)
                    if (result !== undefined && result.ok === true) setDialog(null)
                  },
                })
            : dialog.kind === 'migratePlugins'
              ? h(MigratePluginsDialog, {
                  t,
                  workspace: dialog.workspace,
                  busy: busy === 'plugins/migrate',
                  listLocalPlugins,
                  onClose: () => setDialog(null),
                  onSubmit: async (plugins, autoStart, password) => {
                    const current = dialog
                    const result = await migratePlugins(current.volume, current.workspace, plugins, autoStart, password)
                    if (result !== undefined && result.ok === true) {
                      setDialog(null)
                      if (result.autoStart === true && result.launched?.url) {
                        try { window.open(result.launched.url, '_blank', 'noopener') } catch {}
                      }
                    }
                    return result
                  },
                })
            : dialog.kind === 'password'
            ? h(PasswordDialog, {
                t,
                workspace: dialog.workspace,
                message: dialog.message,
                hint: dialog.hint ?? dialog.workspace?.passwordHint ?? '',
                onClose: () => setDialog(null),
                onForgot: () => setDialog({ kind: 'forgot', volume: dialog.volume, workspace: dialog.workspace }),
                onSubmit: async (password) => {
                  const current = dialog
                  setDialog(null)
                  await openWorkspace(current.volume, current.workspace, password)
                },
              })
            : dialog.kind === 'removeDeclared'
              ? h(RemoveDeclaredDialog, {
                  t,
                  volume: dialog.volume,
                  workspace: dialog.workspace,
                  entry: dialog.entry,
                  onClose: () => setDialog(null),
                  onDone: async () => {
                    setDialog(null)
                    setNotice(t('panel.declaredRemoved'))
                    await load(false)
                  },
                })
            : dialog.kind === 'plugins'
              ? h(PluginsDialog, {
                  t,
                  workspace: dialog.workspace,
                  missing: dialog.missing ?? [],
                  optional: dialog.optional ?? [],
                  conflicts: dialog.conflicts ?? [],
                  busy: busy === 'install',
                  onClose: () => setDialog(null),
                  // "Open anyway" keeps the password and asks the Host to
                  // launch without the missing plugins.
                  onSkip: async () => {
                    const current = dialog
                    setDialog(null)
                    await openWorkspace(current.volume, current.workspace, current.password ?? '', true)
                  },
                  onRemoveMissing: async () => {
                    const current = dialog
                    const gapNames = new Set([...(current.missing ?? []), ...(current.optional ?? [])].map((x) => x.name))
                    const remaining = (current.workspace.plugins ?? []).filter((p) => !gapNames.has(p.name))
                    const result = await run('install', () =>
                      request('/update', {
                        root: current.volume.root,
                        id: current.workspace.id,
                        password: current.password ?? '',
                        plugins: remaining,
                      }),
                    )
                    if (result === undefined) return
                    if (result.ok !== true) {
                      setError(serverText(String(result.message ?? '').split('\n').slice(-3).join(' '), t))
                      return
                    }
                    setDialog(null)
                    setNotice(t('panel.declaredRemoved'))
                    await openWorkspace(current.volume, current.workspace, current.password ?? '', true)
                  },
                  onInstall: async (includeOptional) => {
                    const current = dialog
                    const result = await run('install', () =>
                      request('/install', {
                        root: current.volume.root,
                        id: current.workspace.id,
                        includeOptional,
                        password: current.password ?? '',
                      }),
                    )
                    if (result === undefined) return
                    if (result.ok === true) {
                      setDialog(null)
                      setNotice(`${t('panel.install')} ✓ ${(result.installed ?? []).join(', ') || '—'}`)
                      // Re-open with the password we already collected, so an
                      // encrypted workspace does not prompt a second time.
                      await openWorkspace(current.volume, current.workspace, current.password ?? '')
                      return
                    }
                    setError(serverText((result.output ?? '').split('\n').slice(-3).join(' '), t))
                  },
                })
              : dialog.kind === 'launched'
                ? h(LaunchedDialog, {
                    t,
                    workspace: dialog.workspace,
                    url: dialog.url,
                    port: dialog.port ?? null,
                    portError: dialog.portError ?? '',
                    pending: dialog.pending === true,
                    onClose: () => setDialog(null),
                    onRetry: async () => {
                      const current = dialog
                      setDialog(null)
                      await openWorkspace(current.volume, current.workspace, current.password ?? '')
                    },
                    onChangePort: async (nextPort) => {
                      const current = dialog
                      const result = await openWorkspace(current.volume, current.workspace, current.password ?? '', false, { port: nextPort })
                      // A changed port is a NEW instance: the dialog must point at
                      // the new address, otherwise the box says "saved" while the
                      // link above still opens the old port.
                      if (result !== undefined && result.ok === true) {
                        setDialog((previous) =>
                          previous === null || previous.kind !== 'launched'
                            ? previous
                            : {
                                ...previous,
                                url: result.url ?? '',
                                // An empty box means "auto" (user m18116): the
                                // host still reports the port it just picked, but
                                // writing that number back into the box would make
                                // the next open look like a pinned port.
                                port: Number.isInteger(nextPort) ? (Number.isInteger(result.port) ? result.port : nextPort) : null,
                                portError: '',
                                password: current.password ?? '',
                              },
                        )
                      }
                      return result
                    },
                  })
                : dialog.kind === 'deleteRoot'
                  ? h(DeleteDialog, {
                      t,
                      workspace: { name: dialog.volume.root },
                      volume: dialog.volume,
                      busy: busy === 'root/delete',
                      onClose: () => setDialog(null),
                      onSubmit: async (confirmPhrase) => {
                        const current = dialog
                        await deleteRootInstance(current.volume, confirmPhrase)
                        setDialog(null)
                      },
                    })
                : dialog.kind === 'delete'
                  ? h(DeleteDialog, {
                      t,
                      workspace: dialog.workspace,
                      volume: dialog.volume,
                      busy: busy === 'root/delete',
                      onClose: () => setDialog(null),
                      onSubmit: async (confirmPhrase, password) => {
                        const current = dialog
                        await deleteWorkspace(current.volume, current.workspace, confirmPhrase, password)
                        setDialog(null)
                      },
                    })
                  : dialog.kind === 'migrate'
                    ? h(MigrateDialog, {
                        t,
                        volume: dialog.volume,
                        workspace: dialog.workspace,
                        volumes,
                        onClose: () => setDialog(null),
                        onSubmit: async (toRoot, move, password) => {
                          const current = dialog
                          const result = await run('migrate', () =>
                            request('/migrate', {
                              root: current.volume.root,
                              id: current.workspace.id,
                              toRoot,
                              move,
                              password,
                            }),
                          )
                          if (result === undefined) return false
                          setDialog(null)
                          const queued = Number(result.pluginsQueued ?? 0)
                          const queuedText = t('panel.migrateQueued', { count: queued }).replace('{count}', String(queued))
                          setNotice(
                            `${t('panel.migrate')} ✓ ${result.name} → ${result.toRoot}` +
                            (queued > 0 ? ` · ${queuedText}` : ''),
                          )
                          await load(false)
                          return true
                        },
                      })
                    : dialog.kind === 'rename'
                      ? h(RenameDialog, { t, volume: dialog.volume, workspace: dialog.workspace, onClose: () => setDialog(null), onDone: async (msg) => { setDialog(null); setNotice(msg); await load(false) } })
                    : dialog.kind === 'sessions'
                      ? h(SessionMigrateDialog, { t, volume: dialog.volume, workspace: dialog.workspace, volumes, onClose: () => setDialog(null), onDone: async (msg) => { setDialog(null); setNotice(msg); await load(false) } })
                    : dialog.kind === 'unifiedMigrate'
                      ? h(UnifiedMigrateDialog, { t, volume: dialog.volume, workspace: dialog.workspace, volumes, onClose: () => setDialog(null), onDone: async (msg) => { setDialog(null); setNotice(msg); await load(false) } })
                    : dialog.kind === 'backup'
                      ? h(BackupDialog, { t, volume: dialog.volume, workspace: dialog.workspace, volumes, onClose: () => setDialog(null), onDone: async (msg) => { setDialog(null); setNotice(msg); await load(false) } })
                    : dialog.kind === 'recovery'
                      ? h(RecoveryDialog, { t, code: dialog.code, hint: dialog.hint, onClose: () => setDialog(null) })
                    : dialog.kind === 'forgot'
                      ? h(ForgotPasswordDialog, { t, volume: dialog.volume, workspace: dialog.workspace, onClose: () => setDialog(null), onDone: async (r) => {
                          if (r && r.recoveryCode) setDialog({ kind: 'recovery', code: r.recoveryCode, hint: r.passwordHint ?? '' })
                          else { setDialog(null); setNotice(t('panel.recovered')) }
                          await load(false)
                        } })
                    : dialog.kind === 'create'
                      ? h(CreateDialog, {
                          t,
                          fixedRoot: dialog.volume?.root,
                          onClose: () => setDialog(null),
                          onSubmit: async (values) => {
                            if (dialog.volume === undefined) return false
                            const result = await run('create', () =>
                              request('/create', {
                                root: dialog.volume.root,
                                name: values.name,
                                password: values.password,
                                notes: values.notes,
                                hint: values.hint,
                              }),
                            )
                            if (result === undefined) return false
                            if (result.recoveryCode) setDialog({ kind: 'recovery', code: result.recoveryCode, hint: result.passwordHint ?? '' })
                            else setDialog(null)
                            setNotice(`${t('panel.createTitle')} ✓ ${result.name}`)
                            await load(false)
                            return true
                          },
                        })
                      : null,
      )
    }

    /** Create form, used both inline and per volume. */
    function CreateDialog({ t, fixedRoot, defaultRoot, defaultName, onClose, onSubmit }) {
      const [root, setRoot] = React.useState(fixedRoot ?? defaultRoot ?? '')
      const [name, setName] = React.useState(defaultName ?? '')
      const [password, setPassword] = React.useState('')
      const [confirm, setConfirm] = React.useState('')
      const [notes, setNotes] = React.useState('')
      const [hint, setHint] = React.useState('')
      const [submitting, setSubmitting] = React.useState(false)
      const [mismatch, setMismatch] = React.useState(false)
      const submit = async () => {
        if (submitting) return
        if (password !== confirm) {
          setMismatch(true)
          return
        }
        setMismatch(false)
        setSubmitting(true)
        try {
          await onSubmit({ root: root.trim(), name: name.trim(), password, notes: notes.trim(), hint: hint.trim() })
        } finally {
          setSubmitting(false)
        }
      }
      return h(
        Modal,
        {
          title: t('panel.createTitle'),
          onClose,
          footer: [
            h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
            h(Button, { key: 'ok', kind: 'primary', onClick: () => void submit(), disabled: submitting }, t('panel.create')),
          ],
        },
        fixedRoot === undefined
          ? h(Field, { label: t('panel.rootPath') }, h(TextField, {
              value: root,
              onChange: setRoot,
              placeholder: t('panel.rootPlaceholder'),
            }))
          : h('div', { style: { fontFamily: T.mono, fontSize: 12, color: T.labelSecondary } }, fixedRoot),
        h(Field, { label: t('panel.name') }, h(TextField, {
          value: name,
          onChange: setName,
          placeholder: t('panel.namePlaceholder'),
          autoFocus: true,
          onEnter: () => void submit(),
        })),
        h(Field, { label: t('panel.passwordLabel') }, h(PasswordField, {
          t,
          value: password,
          onChange: (value) => { setPassword(value); setMismatch(false) },
          placeholder: t('panel.passwordPlaceholder'),
          onEnter: () => void submit(),
        })),
        h(Field, { label: t('panel.passwordConfirmLabel') }, h(PasswordField, {
          t,
          value: confirm,
          onChange: (value) => { setConfirm(value); setMismatch(false) },
          placeholder: t('panel.passwordConfirmPlaceholder'),
          onEnter: () => void submit(),
        })),
        mismatch
          ? h('div', { style: { color: T.error, fontSize: 12 } }, t('panel.passwordMismatch'))
          : null,
        h(Field, { label: t('panel.hintLabel') }, h(TextField, { value: hint, onChange: setHint, placeholder: t('panel.hintPlaceholder') })),
        h(Field, { label: t('panel.notes') }, h(TextField, { value: notes, onChange: setNotes })),
      )
    }

    /** Initialize a portable root on a drive the user names. */
    function InitDialog({ t, onClose, onSubmit }) {
      const [root, setRoot] = React.useState('')
      const [submitting, setSubmitting] = React.useState(false)
      const submit = async () => {
        if (submitting || root.trim() === '') return
        setSubmitting(true)
        try {
          await onSubmit(root.trim())
        } finally {
          setSubmitting(false)
        }
      }
      return h(
        Modal,
        {
          title: t('panel.initRoot'),
          onClose,
          footer: [
            h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
            h(Button, {
              key: 'ok',
              kind: 'primary',
              onClick: () => void submit(),
              disabled: submitting || root.trim() === '',
            }, t('panel.init')),
          ],
        },
        h(Field, { label: t('panel.rootPath') }, h(TextField, {
          value: root,
          onChange: setRoot,
          placeholder: t('panel.rootPlaceholder'),
          autoFocus: true,
          onEnter: () => void submit(),
        })),
      )
    }

    /** Password prompt of one locked workspace. */
    function PasswordDialog({ t, workspace, message, hint, onForgot, onClose, onSubmit }) {
      const [password, setPassword] = React.useState('')
      const [submitting, setSubmitting] = React.useState(false)
      const [failed, setFailed] = React.useState(message !== undefined && message !== '')
      const submit = async () => {
        if (submitting) return
        setSubmitting(true)
        try {
          await onSubmit(password)
        } finally {
          setSubmitting(false)
          setFailed(true)
        }
      }
      return h(
        Modal,
        {
          title: `${t('panel.unlockTitle')} · ${workspace.name}`,
          onClose,
          footer: [
            h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
            ...(onForgot ? [h(Button, { key: 'forgot', onClick: onForgot }, t('panel.forgotPassword'))] : []),
            h(Button, { key: 'ok', kind: 'primary', onClick: () => void submit(), disabled: submitting }, t('panel.unlock')),
          ],
        },
        h(Field, { label: t('panel.passwordLabel') }, h(PasswordField, {
          t,
          value: password,
          onChange: (value) => { setPassword(value); setFailed(false) },
          autoFocus: true,
          onEnter: () => void submit(),
        })),
        hint && hint !== ''
          ? h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.showHint') + '：' + hint)
          : null,
        failed ? h('div', { style: { color: T.error, fontSize: 12 } }, t('panel.wrongPassword')) : null,
      )
    }

    /** Missing-plugin report with the one-click install. */
    function PluginsDialog({ t, workspace, missing, optional, conflicts, busy, onClose, onInstall, onSkip, onRemoveMissing }) {
      const conflictList = Array.isArray(conflicts) ? conflicts : []
      const hasGaps = missing.length > 0 || optional.length > 0
      return h(
        Modal,
        {
          title: `${t('panel.pluginsTitle')} · ${workspace.name}`,
          onClose,
          width: 460,
          footer: [
            hasGaps && typeof onRemoveMissing === 'function'
              ? h(Button, { key: 'removeMissing', onClick: () => void onRemoveMissing(), disabled: busy }, t('panel.declaredRemoveMissing'))
              : null,
            h(Button, { key: 'skip', onClick: () => void onSkip(), disabled: busy }, busy ? t('panel.installing') : t('panel.skip')),
            optional.length === 0
              ? null
              : h(Button, { key: 'all', onClick: () => void onInstall(true), disabled: busy }, t('panel.installOptional')),
            h(Button, { key: 'ok', kind: 'primary', onClick: () => void onInstall(false), disabled: busy }, t('panel.install')),
          ],
        },
        h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.pluginsBody')),
        hasGaps
          ? h(
              'div',
              { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
              missing.map((entry) =>
                h(
                  'div',
                  { key: entry.name, style: { display: 'flex', gap: 8, alignItems: 'center' } },
                  h(Badge, { tone: 'error' }, t('panel.required')),
                  h('span', { style: { fontFamily: T.mono, fontSize: 12 } }, entry.spec),
                ),
              ),
              optional.map((entry) =>
                h(
                  'div',
                  { key: entry.name, style: { display: 'flex', gap: 8, alignItems: 'center' } },
                  h(Badge, { tone: 'neutral' }, t('panel.optional')),
                  h('span', { style: { fontFamily: T.mono, fontSize: 12, color: T.labelSecondary } }, entry.spec),
                ),
              ),
            )
          : h('div', { style: { fontSize: 12, color: T.labelTertiary } }, t('panel.noPlugins')),
        conflictList.length === 0
          ? null
          : h(
              'div',
              { style: { marginTop: 12, borderTop: `1px solid ${T.borderL1}`, paddingTop: 10 } },
              h('div', { style: { fontSize: 12, color: T.warn, fontWeight: 600 } }, t('panel.conflict')),
              h('div', { style: { fontSize: 12, color: T.labelSecondary, marginTop: 4 } }, t('panel.conflictBody')),
              conflictList.map((item) =>
                h(
                  'div',
                  { key: item.name, style: { fontSize: 12, marginTop: 8, paddingLeft: 8, borderLeft: `2px solid ${T.warn}` } },
                  h('div', { style: { fontFamily: T.mono, color: T.labelPrimary } }, item.name),
                  (item.reasons ?? []).map((reason, i) =>
                    h('div', { key: i, style: { color: T.labelSecondary, marginTop: 2 } }, serverText(reason, t)),
                  ),
                  typeof item.advice === 'string' && item.advice !== ''
                    ? h('div', { style: { color: T.labelPrimary, marginTop: 4 } }, `${t('panel.conflictAdvice')}: ${serverText(item.advice, t)}`)
                    : null,
                ),
              ),
            ),
      )
    }

    /** The URL of a freshly launched portable instance, plus its pinned port. */
    function LaunchedDialog({ t, workspace, url, port, portError: initialPortError, pending, onClose, onRetry, onChangePort }) {
      const [copied, setCopied] = React.useState(false)
      // The box mirrors the saved port; an empty box means "auto-assign", and
      // nothing is persisted for that case (same as before this feature).
      const [portText, setPortText] = React.useState(port == null ? '' : String(port))
      const [busyPort, setBusyPort] = React.useState(false)
      const [portError, setPortError] = React.useState(initialPortError ?? '')
      const [portNotice, setPortNotice] = React.useState('')
      const copy = async () => {
        try {
          await navigator.clipboard.writeText(url)
          setCopied(true)
          window.setTimeout(() => setCopied(false), 1500)
        } catch {
          setCopied(false)
        }
      }
      const submitPort = async () => {
        if (busyPort === true) return
        const text = String(portText ?? '').trim()
        let next = null
        if (text !== '') {
          if (!/^\d+$/.test(text) || Number(text) < 1024 || Number(text) > 65535) {
            setPortError(t('panel.portInvalid'))
            setPortNotice('')
            return
          }
          next = Number(text)
        }
        // Typing the port that is already saved is a no-op (user m18116):
        // restarting the instance to land on the same number only costs the
        // user their session, so say so instead of acting.
        if (next !== null && port != null && next === port) {
          setPortError('')
          setPortNotice(t('panel.portSame'))
          return
        }
        setBusyPort(true)
        setPortError('')
        setPortNotice('')
        try {
          const result = await onChangePort(next)
          if (result !== undefined && result.ok === true && result.stage === 'port-same') {
            setPortNotice(t('panel.portSame'))
          } else if (result !== undefined && result.ok === true) {
            setPortText(next == null ? '' : String(next))
            setPortNotice(next == null ? t('panel.portAuto') : t('panel.portSaved'))
          } else {
            // The Host names the exact reason ("端口被占用，请更换端口。"),
            // so show its text and let the user fix the number in place.
            setPortError(serverText(result?.message ?? '', t) || t('panel.portBusy'))
          }
        } finally {
          setBusyPort(false)
        }
      }
      const portRow = h(
        'div',
        { style: { marginTop: 14 } },
        h('div', { style: { fontSize: 12, color: T.labelSecondary, marginBottom: 4 } }, t('panel.fixedPort')),
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 8 } },
          h('input', {
            type: 'text',
            inputMode: 'numeric',
            value: portText,
            placeholder: t('panel.fixedPortPlaceholder'),
            'aria-label': t('panel.fixedPort'),
            disabled: busyPort === true,
            onChange: (event) => {
              setPortText(event.target.value)
              setPortError('')
              setPortNotice('')
            },
            onKeyDown: (event) => {
              if (event.key === 'Enter') void submitPort()
            },
            style: {
              // Short on purpose (user m18116): a full-width box pushed the
              // button against the footer actions and invited misclicks.
              width: 120,
              flex: '0 0 auto',
              minWidth: 0,
              height: 30,
              boxSizing: 'border-box',
              padding: '0 10px',
              border: `0.5px solid ${portError === '' ? T.border : T.error}`,
              borderRadius: T.radius,
              background: T.bgBase,
              color: T.labelPrimary,
              font: `13px/20px ${T.font}`,
              outline: 'none',
            },
          }),
          h(
            Button,
            { kind: 'primary', onClick: () => void submitPort() },
            busyPort === true ? t('panel.changingPort') : t('panel.changePort'),
          ),
        ),
        // The accepted range and what an empty box means belong next to the
        // field itself, not only in a placeholder that typing erases (m18190).
        h('div', { style: { marginTop: 6, fontSize: 12, color: T.labelTertiary } }, t('panel.fixedPortHint')),
        portError === ''
          ? null
          : h('div', { style: { marginTop: 6, fontSize: 12, color: T.error } }, portError),
        portNotice === ''
          ? null
          : h('div', { style: { marginTop: 6, fontSize: 12, color: T.success } }, portNotice),
      )
      return h(
        Modal,
        {
          title: `${t('panel.open')} · ${workspace.name}`,
          onClose,
          width: 460,
          footer: [
            h(Button, { key: 'close', onClick: onClose }, t('panel.dismiss')),
            url === ''
              ? h(Button, { key: 'retry', kind: 'primary', onClick: () => void onRetry() }, t('panel.retry'))
              : h(Button, { key: 'copy', onClick: () => void copy() }, copied ? t('panel.copied') : t('panel.copy')),
            url === ''
              ? null
              : h(
                  'a',
                  {
                    key: 'open',
                    href: url,
                    target: '_blank',
                    rel: 'noopener',
                    style: {
                      display: 'inline-flex',
                      alignItems: 'center',
                      height: 28,
                      padding: '0 12px',
                      borderRadius: T.radius,
                      background: T.brand,
                      color: 'var(--dsw-alias-bg-base, #fff)',
                      font: `13px/20px ${T.font}`,
                      textDecoration: 'none',
                    },
                  },
                  t('panel.openInstance'),
                ),
          ],
        },
        h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.launchUrl')),
        h(
          'div',
          {
            style: {
              padding: '8px 10px',
              borderRadius: T.radius,
              background: T.bgLayer2,
              font: `12px/18px ${T.mono}`,
              wordBreak: 'break-all',
              color: T.labelPrimary,
            },
          },
          pending ? t('panel.opening') : url,
        ),
        portRow,
      )
    }

    /** Ask before copying this machine's DSH account onto the volume. */
    function AccountDialog({ t, volume, onClose, onSubmit }) {
      const [busy, setBusy] = React.useState(false)
      return h(
        Modal,
        {
          title: t('panel.accountImport'),
          onClose,
          width: 460,
          footer: [
            h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
            h(Button, {
              key: 'ok',
              kind: 'primary',
              disabled: busy,
              onClick: async () => {
                if (busy) return
                setBusy(true)
                try {
                  await onSubmit()
                } finally {
                  setBusy(false)
                }
              },
            }, busy ? t('panel.working') : t('panel.accountImport')),
          ],
        },
        h('div', { style: { fontSize: 12, color: T.labelSecondary, lineHeight: '20px' } }, t('panel.accountBody')),
        h(
          'div',
          {
            style: {
              marginTop: 8,
              padding: '8px 10px',
              borderRadius: T.radius,
              background: T.bgLayer2,
              font: `12px/18px ${T.mono}`,
              wordBreak: 'break-all',
              color: T.labelPrimary,
            },
          },
          volume.account?.portableHome ?? volume.root,
        ),
      )
    }

    /** Yes/no confirmation. */
    function ConfirmDialog({ t, title, body, confirmLabel, danger, onClose, onConfirm }) {
      const [busy, setBusy] = React.useState(false)
      return h(
        Modal,
        {
          title,
          onClose,
          footer: [
            h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
            h(Button, {
              key: 'ok',
              kind: danger ? 'danger' : 'primary',
              onClick: async () => {
                if (busy) return
                setBusy(true)
                try {
                  await onConfirm()
                } finally {
                  setBusy(false)
                }
              },
              disabled: busy,
            }, confirmLabel),
          ],
        },
        h('div', { style: { fontSize: 12, color: T.labelSecondary } }, body),
      )
    }

    /** Move a workspace to another portable root. */
    function MigrateDialog({ t, volume, workspace, volumes, onClose, onSubmit }) {
      const others = volumes.filter((entry) => entry.root.toLowerCase() !== volume.root.toLowerCase()).map((entry) => entry.root)
      const [toRoot, setToRoot] = React.useState(others[0] ?? '')
      const [move, setMove] = React.useState(false)
      const [password, setPassword] = React.useState('')
      const [submitting, setSubmitting] = React.useState(false)
      const needsPassword = workspace.passwordProtected === true
      const submit = async () => {
        if (submitting || toRoot.trim() === '') return
        if (needsPassword && password.trim() === '') return
        setSubmitting(true)
        try {
          await onSubmit(toRoot.trim(), move, password)
        } finally {
          setSubmitting(false)
        }
      }
      return h(
        Modal,
        {
          title: `${t('panel.migrate')} · ${workspace.name}`,
          onClose,
          footer: [
            h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
            h(Button, {
              key: 'ok',
              kind: 'primary',
              onClick: () => void submit(),
              disabled: submitting || toRoot.trim() === '' || (needsPassword && password.trim() === ''),
            }, submitting ? t('panel.migrating') : t('panel.migrateGo')),
          ],
        },
        h(Field, { label: t('panel.moveTo') }, h(TextField, {
          value: toRoot,
          onChange: setToRoot,
          placeholder: t('panel.rootPlaceholder'),
          autoFocus: !needsPassword,
        })),
        needsPassword
          ? h(Field, { label: t('panel.migratePasswordLabel') }, h(PasswordField, {
              t,
              value: password,
              onChange: setPassword,
              placeholder: t('panel.migratePasswordPlaceholder'),
              autoFocus: true,
              onEnter: () => void submit(),
            }))
          : null,
        others.length === 0
          ? null
          : h(
              'div',
              { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
              others.map((root) =>
                h(Button, { key: root, onClick: () => setToRoot(root) }, root),
              ),
            ),
        h(
          'label',
          { style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: T.labelSecondary } },
          h('input', {
            type: 'checkbox',
            checked: move,
            onChange: (event) => setMove(event.target.checked),
          }),
          t('panel.migrateMove'),
        ),
      )
    }

    /**
     * Delete requires the exact acknowledgement phrase AND the workspace
     * password (empty when the workspace has none). The Host validates both
     * again, so typing the phrase is mandatory even via a raw HTTP call.
     */
    function DeleteDialog({ t, workspace, volume, busy, onClose, onSubmit }) {
      const phrase = t('panel.deleteConfirmWord')
      const [typed, setTyped] = React.useState('')
      const [password, setPassword] = React.useState('')
      const [submitting, setSubmitting] = React.useState(false)
      const exact = typed === phrase
      const submit = async () => {
        if (submitting || !exact) return
        setSubmitting(true)
        try {
          await onSubmit(typed, password)
        } finally {
          setSubmitting(false)
        }
      }
      return h(
        Modal,
        {
          title: `${t('panel.deleteInstance')} · ${volume?.root ?? workspace.name}`,
          onClose,
          width: 460,
          footer: [
            h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
            h(Button, {
              key: 'ok',
              kind: 'danger',
              onClick: () => void submit(),
              disabled: submitting || busy === true || !exact,
            }, submitting ? t('panel.working') : t('panel.deleteNow')),
          ],
        },
        h('div', { style: { fontSize: 12, color: T.error, marginBottom: 6 } }, t('panel.deleteInstanceWarn')),
        h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.deletePhrase')),
        h(
          'div',
          {
            style: {
              margin: '8px 0 4px',
              padding: '8px 10px',
              borderRadius: T.radius,
              background: T.bgLayer2,
              font: `12px/18px ${T.mono}`,
              color: T.labelPrimary,
              userSelect: 'none',
            },
          },
          phrase,
        ),
        h(Field, { label: t('panel.deletePhraseLabel') }, h(TextField, {
          value: typed,
          onChange: setTyped,
          placeholder: phrase,
          autoFocus: true,
        })),
        h(Field, { label: t('panel.deletePasswordLabel') }, h(PasswordField, {
          t,
          value: password,
          onChange: setPassword,
          placeholder: t('panel.deletePasswordPlaceholder'),
          onEnter: () => void submit(),
        })),
      )
    }

    /** Change (or clear) the workspace password after verifying the old one. */
    function ChangePasswordDialog({ t, workspace, busy, onClose, onSubmit }) {
      const [oldPassword, setOldPassword] = React.useState('')
      const [newPassword, setNewPassword] = React.useState('')
      const [confirmPassword, setConfirmPassword] = React.useState('')
      const [hint, setHint] = React.useState(workspace.passwordHint ?? '')
      const [mismatch, setMismatch] = React.useState(false)
      const [submitting, setSubmitting] = React.useState(false)
      const submit = async () => {
        if (submitting) return
        if (newPassword !== confirmPassword) {
          setMismatch(true)
          return
        }
        setMismatch(false)
        setSubmitting(true)
        try {
          await onSubmit(oldPassword, newPassword, confirmPassword, hint)
        } finally {
          setSubmitting(false)
        }
      }
      return h(
        Modal,
        {
          title: `${t('panel.changePasswordTitle')} · ${workspace.name}`,
          onClose,
          footer: [
            h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
            h(Button, {
              key: 'ok',
              kind: 'primary',
              onClick: () => void submit(),
              disabled: submitting || busy === true,
            }, submitting ? t('panel.working') : t('panel.changePassword')),
          ],
        },
        h(Field, { label: t('panel.oldPassword') }, h(PasswordField, {
          t,
          value: oldPassword,
          onChange: setOldPassword,
          placeholder: t('panel.oldPasswordPlaceholder'),
          autoFocus: true,
        })),
        h(Field, { label: t('panel.newPassword') }, h(PasswordField, {
          t,
          value: newPassword,
          onChange: (value) => { setNewPassword(value); setMismatch(false) },
          placeholder: t('panel.newPasswordPlaceholder'),
        })),
        h(Field, { label: t('panel.confirmNewPassword') }, h(PasswordField, {
          t,
          value: confirmPassword,
          onChange: (value) => { setConfirmPassword(value); setMismatch(false) },
          placeholder: t('panel.confirmNewPasswordPlaceholder'),
          onEnter: () => void submit(),
        })),
        h(Field, { label: t('panel.hintLabel') }, h(TextField, { value: hint, onChange: setHint, placeholder: t('panel.hintPlaceholder') })),
        mismatch
          ? h('div', { style: { color: T.error, fontSize: 12 } }, t('panel.passwordMismatch'))
          : null,
      )
    }

    /** Reset a forgotten password with the one-time recovery code (0.1.4). */
    function ForgotPasswordDialog({ t, volume, workspace, onClose, onDone }) {
      const [recoveryCode, setRecoveryCode] = React.useState('')
      const [newPassword, setNewPassword] = React.useState('')
      const [confirmPassword, setConfirmPassword] = React.useState('')
      const [hint, setHint] = React.useState('')
      const [mismatch, setMismatch] = React.useState(false)
      const [busy, setBusy] = React.useState(false)
      const [err, setErr] = React.useState('')
      const submit = async () => {
        if (busy) return
        if (newPassword !== confirmPassword) { setMismatch(true); return }
        setMismatch(false); setBusy(true); setErr('')
        try {
          const r = await request('/password/recover', {
            root: volume.root, id: workspace.id, recoveryCode: recoveryCode.trim(),
            newPassword, confirmPassword, hint: hint.trim(),
          })
          await onDone(r)
        } catch (e) { setErr(errorMessageOf(e, t)) }
        finally { setBusy(false) }
      }
      return h(Modal, {
        title: t('panel.recoverTitle'), onClose, width: 460,
        footer: [
          h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
          h(Button, { key: 'ok', kind: 'primary', onClick: () => void submit(), disabled: busy }, busy ? t('panel.working') : t('panel.recoverGo')),
        ],
      },
        h('div', { style: { fontSize: 12, color: T.labelSecondary, lineHeight: '20px' } }, t('panel.recoverBody')),
        h(Field, { label: t('panel.recoveryCodeLabel') }, h(TextField, { value: recoveryCode, onChange: setRecoveryCode, placeholder: t('panel.recoveryCodePlaceholder'), autoFocus: true })),
        h(Field, { label: t('panel.newPassword') }, h(PasswordField, { t, value: newPassword, onChange: (v) => { setNewPassword(v); setMismatch(false) }, placeholder: t('panel.newPasswordPlaceholder') })),
        h(Field, { label: t('panel.confirmNewPassword') }, h(PasswordField, { t, value: confirmPassword, onChange: (v) => { setConfirmPassword(v); setMismatch(false) }, placeholder: t('panel.confirmNewPasswordPlaceholder'), onEnter: () => void submit() })),
        h(Field, { label: t('panel.hintLabel') }, h(TextField, { value: hint, onChange: setHint, placeholder: t('panel.hintPlaceholder') })),
        mismatch ? h('div', { style: { color: T.error, fontSize: 12 } }, t('panel.passwordMismatch')) : null,
        err ? h('div', { style: { color: T.error, fontSize: 12 } }, err) : null,
      )
    }

    /** Show a freshly minted one-time recovery code exactly once (0.1.4). */
    function RecoveryDialog({ t, code, hint, onClose }) {
      return h(Modal, {
        title: t('panel.recoveryTitle'), onClose, width: 460,
        footer: [h(Button, { key: 'ok', kind: 'primary', onClick: onClose }, t('panel.recoveryGotIt'))],
      },
        h('div', { style: { fontSize: 12, color: T.warn, lineHeight: '20px' } }, t('panel.recoveryWarn')),
        h(Field, { label: t('panel.recoveryCodeLabel') },
          h('div', { style: { padding: '8px 10px', borderRadius: T.radius, background: T.bgLayer2, font: '15px/22px ' + T.mono, letterSpacing: '1px', userSelect: 'all' } }, code)),
        hint && hint !== '' ? h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.hintLabel') + '：' + hint) : null,
      )
    }

    /** Declare a plugin that should be installed on the portable profile. */
    function AddPluginDialog({ t, workspace, busy, onClose, onSubmit }) {
      const [spec, setSpec] = React.useState('')
      const [optional, setOptional] = React.useState(false)
      const [password, setPassword] = React.useState('')
      const [submitting, setSubmitting] = React.useState(false)
      const submit = async () => {
        if (submitting || spec.trim() === '') return
        setSubmitting(true)
        try {
          await onSubmit(spec.trim(), optional, password)
        } finally {
          setSubmitting(false)
        }
      }
      return h(
        Modal,
        {
          title: `${t('panel.addPluginTitle')} · ${workspace.name}`,
          onClose,
          width: 460,
          footer: [
            h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
            h(Button, {
              key: 'ok',
              kind: 'primary',
              onClick: () => void submit(),
              disabled: submitting || busy === true || spec.trim() === '',
            }, submitting ? t('panel.working') : t('panel.addPlugin')),
          ],
        },
        h('div', { style: { fontSize: 12, color: T.labelSecondary, lineHeight: '20px' } }, t('panel.addPluginBody')),
        h(Field, { label: t('panel.pluginSpec') }, h(TextField, {
          value: spec,
          onChange: setSpec,
          placeholder: t('panel.pluginSpecPlaceholder'),
          autoFocus: true,
          onEnter: () => void submit(),
        })),
        h(
          'label',
          { style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: T.labelSecondary } },
          h('input', {
            type: 'checkbox',
            checked: optional,
            onChange: (event) => setOptional(event.target.checked),
          }),
          t('panel.addPluginOptional'),
        ),
        workspace.passwordProtected === true
          ? h(Field, { label: t('panel.workspacePassword') }, h(PasswordField, {
              t,
              value: password,
              onChange: setPassword,
              placeholder: t('panel.workspacePasswordPlaceholder'),
            }))
          : null,
      )
    }
    /** Migrate installed local-client plugins into the portable instance. */
    function MigratePluginsDialog({ t, workspace, busy, listLocalPlugins, onClose, onSubmit }) {
      const [plugins, setPlugins] = React.useState([])
      const [selected, setSelected] = React.useState([])
      const [autoStart, setAutoStart] = React.useState(false)
      const [password, setPassword] = React.useState('')
      const [loading, setLoading] = React.useState(true)
      const [loadErr, setLoadErr] = React.useState('')
      const [submitting, setSubmitting] = React.useState(false)
      React.useEffect(() => {
        let alive = true
        setLoading(true); setLoadErr('')
        listLocalPlugins()
          .then((r) => {
            if (!alive) return
            if (r && Array.isArray(r.plugins)) {
              setPlugins(r.plugins)
              setSelected(r.plugins.map((p) => p.name))
            }
          })
          .catch((e) => { if (alive) setLoadErr(errorMessageOf(e, t)) })
          .finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [listLocalPlugins, t])
      const toggle = (name) => setSelected((prev) => prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name])
      const submit = async () => {
        if (submitting || selected.length === 0) return
        setSubmitting(true)
        try {
          const chosen = plugins.filter((p) => selected.includes(p.name)).map((p) => ({ name: p.name, version: p.version, optional: false }))
          await onSubmit(chosen, autoStart, password)
        } finally {
          setSubmitting(false)
        }
      }
      return h(
        Modal,
        {
          title: `${t('panel.migratePluginsTitle')} · ${workspace.name}`,
          onClose,
          width: 480,
          footer: [
            h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
            h(Button, {
              key: 'ok',
              kind: 'primary',
              onClick: () => void submit(),
              disabled: submitting || busy === true || loading || selected.length === 0,
            }, submitting ? t('panel.working') : t('panel.migratePluginsGo')),
          ],
        },
        h('div', { style: { fontSize: 12, color: T.labelSecondary, lineHeight: '20px' } }, t('panel.migratePluginsBody')),
        loading
          ? h('div', { style: { fontSize: 12, color: T.labelTertiary } }, t('panel.working'))
          : loadErr
            ? h('div', { style: { fontSize: 12, color: T.error } }, loadErr)
            : plugins.length === 0
              ? h('div', { style: { fontSize: 12, color: T.labelTertiary } }, t('panel.migratePluginsNone'))
              : h('div', { style: { maxHeight: 220, overflow: 'auto', border: '0.5px solid ' + T.border, borderRadius: T.radius, padding: 6 } },
                  plugins.map((p) => h('label', { key: p.name, style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 } },
                    h('input', { type: 'checkbox', checked: selected.includes(p.name), onChange: () => toggle(p.name) }),
                    h('span', null, p.name),
                    h('span', { style: { color: T.labelTertiary, fontFamily: T.mono, fontSize: 11 } }, ' · ' + p.version),
                  )),
                ),
        h('label', { style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: T.labelSecondary, marginTop: 8 } },
          h('input', { type: 'checkbox', checked: autoStart, onChange: (e) => setAutoStart(e.target.checked) }),
          t('panel.migratePluginsAutoStart'),
        ),
        workspace.passwordProtected === true
          ? h(Field, { label: t('panel.workspacePassword') }, h(PasswordField, {
              t,
              value: password,
              onChange: setPassword,
              placeholder: t('panel.workspacePasswordPlaceholder'),
            }))
          : null,
      )
    }
    /** Collapsed-by-default list of declared plugins for one workspace card.
     *  Each card keeps its own open/closed state; expanding reveals the pills
     *  and a small "x" that asks the Host to drop that declared entry. */
    function DeclaredPlugins({ t, plugins, onRemove }) {
      const [open, setOpen] = React.useState(false)
      const list = Array.isArray(plugins) ? plugins : []
      if (list.length === 0) return null
      return h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 8 } },
          h('span', { style: { fontSize: 11, color: T.labelTertiary } }, `${t('panel.declaredPlugins')} (${list.length})`),
          h(Button, { onClick: () => setOpen(!open) }, open ? t('panel.declaredCollapse') : t('panel.declaredExpand')),
        ),
        open
          ? h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
              list.map((entry) =>
                h('span', { key: entry.name, style: { display: 'inline-flex', alignItems: 'center', gap: 2 } },
                  h(Badge, { tone: 'neutral' }, entry.optional ? `${entry.name} (${t('panel.optional')})` : entry.name),
                  h('button', {
                    type: 'button',
                    title: t('panel.declaredRemove'),
                    'aria-label': `${t('panel.declaredRemove')} ${entry.name}`,
                    onClick: () => onRemove(entry),
                    style: { border: 'none', background: 'transparent', color: T.labelTertiary, cursor: 'pointer', padding: '0 3px', fontSize: 13, lineHeight: 1 },
                  }, '×'),
                ),
              ),
            )
          : null,
      )
    }

    /** Remove one declared plugin entry. The Host guards /update with the
     *  workspace password, so a protected workspace must supply it here. */
    function RemoveDeclaredDialog({ t, volume, workspace, entry, onClose, onDone }) {
      const [password, setPassword] = React.useState('')
      const [err, setErr] = React.useState('')
      const [submitting, setSubmitting] = React.useState(false)
      const submit = async () => {
        if (submitting) return
        setSubmitting(true)
        setErr('')
        try {
          const remaining = (workspace.plugins ?? []).filter((p) => p.name !== entry.name)
          const result = await request('/update', {
            root: volume.root,
            id: workspace.id,
            password,
            plugins: remaining,
          })
          if (result && result.ok === true) {
            onDone()
            return
          }
          setErr(serverText(String(result?.message ?? '').split('\n').slice(-3).join(' '), t) || t('error.unknown'))
        } catch (failure) {
          setErr(errorMessageOf(failure, t))
        } finally {
          setSubmitting(false)
        }
      }
      return h(
        Modal,
        {
          title: `${t('panel.declaredRemoveTitle')} · ${workspace.name}`,
          onClose,
          footer: [
            h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
            h(Button, {
              key: 'ok', kind: 'danger', onClick: () => void submit(), disabled: submitting,
            }, submitting ? t('panel.working') : t('panel.declaredRemoveGo')),
          ],
        },
        h('div', { style: { fontSize: 12, color: T.labelSecondary, lineHeight: '20px' } }, t('panel.declaredRemoveBody')),
        h('div', { style: { fontSize: 12, fontFamily: T.mono, color: T.labelPrimary, wordBreak: 'break-all' } }, `${entry.name}${entry.version ? `@${entry.version}` : ''}`),
        workspace.passwordProtected === true
          ? h(Field, { label: t('panel.workspacePassword') }, h(PasswordField, {
              t,
              value: password,
              onChange: setPassword,
              placeholder: t('panel.workspacePasswordPlaceholder'),
              autoFocus: true,
              onEnter: () => void submit(),
            }))
          : null,
        err === '' ? null : h('div', { style: { fontSize: 12, color: T.error } }, err),
      )
    }

    // #endregion

    /**
     * The client half only needs slots and locale; every other service
     * (`sessions`, `uiWorkspace`, …) is read lazily so a missing one degrades
     * the page instead of blocking it.
     */

    /** Rename an existing workspace (0.1.3). */
    function RenameDialog({ t, volume, workspace, onClose, onDone }) {
      const [name, setName] = React.useState(workspace.name ?? '')
      const [password, setPassword] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [err, setErr] = React.useState('')
      const submit = async () => {
        if (busy || name.trim() === '') return
        setBusy(true); setErr('')
        try {
          await request('/update', { root: volume.root, id: workspace.id, name: name.trim(), password })
          await onDone(t('panel.renamed'))
        } catch (e) { setErr(errorMessageOf(e, t)) }
        finally { setBusy(false) }
      }
      return h(Modal, {
        title: t('panel.renameTitle'), onClose, width: 420,
        footer: [
          h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
          h(Button, { key: 'ok', kind: 'primary', onClick: () => void submit(), disabled: busy || name.trim() === '' }, busy ? t('panel.working') : t('panel.renameGo')),
        ],
      },
        h(Field, { label: t('panel.name') }, h(TextField, { value: name, onChange: setName, autoFocus: true, onEnter: () => void submit() })),
        workspace.passwordProtected === true
          ? h(Field, { label: t('panel.workspacePassword') }, h(PasswordField, { t, value: password, onChange: setPassword, placeholder: t('panel.workspacePasswordPlaceholder'), onEnter: () => void submit() }))
          : null,
        err ? h('div', { style: { color: T.error, fontSize: 12 } }, err) : null,
      )
    }

    /** Migrate a multi-selection of sessions between containers (0.1.3). */
    /**
     * Unified migration dialog: three sections (sessions / plugins / models),
     * each keeps its native selection UI and its own enable switch. One click
     * runs every enabled section in order against the same workspace.
     */
    function UnifiedMigrateDialog({ t, volume, workspace, volumes, onClose, onDone }) {
      const needsGate = workspace.passwordProtected === true
      const [verified, setVerified] = React.useState(!needsGate)
      const [gatePassword, setGatePassword] = React.useState('')
      const [password, setPassword] = React.useState('')
      const [gateErr, setGateErr] = React.useState('')
      const [gateBusy, setGateBusy] = React.useState(false)

      // ---- sessions section -------------------------------------------------
      const [doSessions, setDoSessions] = React.useState(true)
      const [sourceKind, setSourceKind] = React.useState('local')
      const [sessions, setSessions] = React.useState([])
      const [selSessions, setSelSessions] = React.useState([])
      const [showUntitled, setShowUntitled] = React.useState(false)
      const [destKey, setDestKey] = React.useState('')
      const [move, setMove] = React.useState(false)
      const [exclude, setExclude] = React.useState(null) // null = use backend defaults

      // ---- plugins section --------------------------------------------------
      const [doPlugins, setDoPlugins] = React.useState(false)
      const [localPlugins, setLocalPlugins] = React.useState([])
      const [selPlugins, setSelPlugins] = React.useState([])

      // ---- model section ----------------------------------------------------
      const [doModel, setDoModel] = React.useState(false)
      const [modelConfig, setModelConfig] = React.useState(null)
      const [selModels, setSelModels] = React.useState([])

      const [loading, setLoading] = React.useState(true)
      const [loadNotes, setLoadNotes] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [progress, setProgress] = React.useState(null) // { step, total, key }
      const [err, setErr] = React.useState('')

      const sourceSpec = sourceKind === 'local'
        ? { kind: 'local' }
        : { kind: 'portable', root: volume.root, id: workspace.id }
      const destOptions = []
      for (const v of volumes || []) {
        for (const w of (v.workspaces || [])) {
          if (sourceKind === 'workspace' && v.root === volume.root && w.id === workspace.id) continue
          destOptions.push({ key: v.root + '::' + w.id, label: v.root + ' / ' + w.name, spec: { kind: 'portable', root: v.root, id: w.id } })
        }
      }
      if (sourceKind !== 'local') destOptions.push({ key: 'local', label: t('panel.localWorkspace'), spec: { kind: 'local' } })
      const dest = destOptions.find((o) => o.key === destKey)

      const verifyGate = async () => {
        if (gateBusy) return
        setGateBusy(true); setGateErr('')
        try {
          await request('/password/verify', { root: volume.root, id: workspace.id, password: gatePassword })
          setPassword(gatePassword); setVerified(true)
        } catch (e) { setGateErr(errorMessageOf(e, t)) }
        finally { setGateBusy(false) }
      }

      // Load all three data sets once verified.
      React.useEffect(() => {
        if (!verified) return
        let alive = true
        setLoading(true); setLoadNotes('')
        const notes = []
        Promise.all([
          request('/sessions/list', { source: sourceSpec, password }).catch((e) => { notes.push(t('panel.umLoadSessionsFail') + ': ' + errorMessageOf(e, t)); return { sessions: [] } }),
          request('/plugins/local/list', {}, 30000).catch((e) => { notes.push(t('panel.umLoadPluginsFail') + ': ' + errorMessageOf(e, t)); return { plugins: [] } }),
          request('/model/local', {}, 30000).catch((e) => { notes.push(t('panel.umLoadModelFail') + ': ' + errorMessageOf(e, t)); return { config: null } }),
          request('/sessions/excludes', {}, 30000).catch(() => ({ defaults: null })),
        ]).then(([s, p, m, ex]) => {
          if (!alive) return
          if (Array.isArray(ex.defaults)) setExclude(ex.defaults.map((x) => String(x).toLowerCase()))
          setSessions(Array.isArray(s.sessions) ? s.sessions : [])
          setSelSessions([])
          const pl = Array.isArray(p.plugins) ? p.plugins : []
          setLocalPlugins(pl); setSelPlugins(pl.map((x) => x.name))
          setModelConfig(m.config ?? null)
          setDoModel(!!(m.config && (m.config.defaultModel || m.config.llmProviders)))
          const allKeys = []
          const providers0 = m.config?.llmProviders?.providers ?? {}
          for (const [pName, pVal] of Object.entries(providers0)) {
            for (const mod of (Array.isArray(pVal?.models) ? pVal.models : [])) {
              if (mod && typeof mod.id === 'string') allKeys.push(pName + '::' + mod.id)
            }
          }
          setSelModels(allKeys)
          setLoadNotes(notes.join(' · '))
        }).finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [verified, password, sourceKind])

      const titled = React.useMemo(
        () => sessions.filter((s) => typeof s.title === 'string' && s.title.trim() !== ''),
        [sessions],
      )
      const visibleSessions = showUntitled ? sessions : titled
      const toggleSession = (id) => setSelSessions((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])
      const togglePlugin = (name) => setSelPlugins((prev) => prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name])
      // Flatten every model of every custom provider into a checkable list.
      const modelEntries = React.useMemo(() => {
        const out = []
        const providers = modelConfig?.llmProviders?.providers ?? {}
        for (const [pName, pVal] of Object.entries(providers)) {
          for (const mod of (Array.isArray(pVal?.models) ? pVal.models : [])) {
            if (!mod || typeof mod.id !== 'string') continue
            out.push({ key: pName + '::' + mod.id, provider: pName, id: mod.id, name: mod.name || mod.id })
          }
        }
        return out
      }, [modelConfig])
      const toggleModel = (key) => setSelModels((prev) => prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key])
      // Build the config actually sent to /model/migrate: keep selected models
      // only, and repoint defaultModel to a selected one if it was filtered out.
      const filteredModelConfig = React.useMemo(() => {
        if (!modelConfig) return null
        const sel = new Set(selModels)
        const providers = {}
        for (const [pName, pVal] of Object.entries(modelConfig.llmProviders?.providers ?? {})) {
          const kept = (Array.isArray(pVal.models) ? pVal.models : []).filter((mod) => sel.has(pName + '::' + mod.id))
          if (kept.length === 0) continue
          providers[pName] = { ...pVal, models: kept }
        }
        if (Object.keys(providers).length === 0) return null
        let def = modelConfig.defaultModel
        if (def && !(sel.has((def.provider ?? '') + '::' + (def.model ?? '')))) {
          const first = modelEntries.find((e) => providers[e.provider] && providers[e.provider].models.some((m) => m.id === e.id))
          if (first) def = { ...def, provider: first.provider, model: first.id }
        }
        return {
          ...modelConfig,
          defaultModel: def,
          llmProviders: { ...(modelConfig.llmProviders ?? {}), providers },
        }
      }, [modelConfig, selModels, modelEntries])

      const run = async () => {
        if (busy) return
        const steps = []
        if (doSessions && selSessions.length > 0 && dest !== undefined) steps.push('session')
        if (doPlugins && selPlugins.length > 0) steps.push('plugin')
        if (doModel && filteredModelConfig) steps.push('model')
        if (steps.length === 0) return
        setBusy(true); setErr('')
        setProgress({ step: 0, total: steps.length, key: steps[0] })
        const results = []
        let done = 0
        const advance = () => {
          done += 1
          if (done < steps.length) setProgress({ step: done, total: steps.length, key: steps[done] })
        }
        try {
          // 1) sessions
          if (steps.includes('session')) {
            const r = await request('/sessions/migrate', { source: sourceSpec, target: dest.spec, sessionIds: selSessions, move, password, exclude: exclude === null ? undefined : exclude })
            results.push(t('panel.sessionMigrated').replace('{count}', String(r.moved ?? 0)))
            advance()
          }
          // 2) plugins
          if (steps.includes('plugin')) {
            const chosen = localPlugins.filter((p) => selPlugins.includes(p.name)).map((p) => ({ name: p.name, version: p.version, optional: false }))
            const r = await request('/plugins/migrate', { root: volume.root, id: workspace.id, plugins: chosen, autoStart: false, password }, 300000)
            results.push(t('panel.pluginsMigrated') + ' ' + (r.installed ?? []).join('、'))
            advance()
          }
          // 3) model (only selected models; default repointed if needed)
          if (steps.includes('model')) {
            const r = await request('/model/migrate', { root: volume.root, id: workspace.id, config: filteredModelConfig, password })
            results.push(t('panel.modelMigrated') + (r.model ? ' ' + r.model : ''))
            advance()
          }
          setProgress({ step: steps.length, total: steps.length, key: 'done' })
          await onDone(results.join('；') || t('panel.umNothing'))
        } catch (e) {
          setErr(errorMessageOf(e, t))
        } finally {
          setBusy(false)
          setProgress(null)
        }
      }

      if (!verified) {
        return h(Modal, {
          title: t('panel.sessionVerifyTitle'), onClose, width: 420,
          footer: [
            h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
            h(Button, { key: 'ok', kind: 'primary', onClick: () => void verifyGate(), disabled: gateBusy }, gateBusy ? t('panel.working') : t('panel.sessionVerifyGo')),
          ],
        },
          h('div', { style: { fontSize: 12, color: T.labelSecondary, lineHeight: '20px' } }, t('panel.sessionVerifyBody')),
          h(Field, { label: t('panel.workspacePassword') }, h(PasswordField, { t, value: gatePassword, onChange: setGatePassword, autoFocus: true, placeholder: t('panel.workspacePasswordPlaceholder'), onEnter: () => void verifyGate() })),
          gateErr ? h('div', { style: { color: T.error, fontSize: 12 } }, gateErr) : null,
        )
      }

      const sectionBox = (title, enabled, setEnabled, children) => h(
        'div',
        { style: { border: '0.5px solid ' + T.border, borderRadius: T.radius, padding: 10, display: 'flex', flexDirection: 'column', gap: 8 } },
        h('label', { style: { display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, fontWeight: 600 } },
          h('input', { type: 'checkbox', checked: enabled, onChange: (e) => setEnabled(e.target.checked) }),
          title,
        ),
        enabled ? children : null,
      )

      const progressLabel = (key) => key === 'session' ? t('panel.sessionMigrate')
        : key === 'plugin' ? t('panel.migratePlugins')
        : key === 'model' ? t('panel.modelMigrate')
        : t('panel.umDone')

      return h(Modal, {
        title: t('panel.unifiedMigrateTitle'), onClose, width: 580,
        footer: [
          h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
          h(Button, { key: 'ok', kind: 'primary', onClick: () => void run(), disabled: busy || loading || !(
            (doSessions && selSessions.length > 0 && dest !== undefined) ||
            (doPlugins && selPlugins.length > 0) ||
            (doModel && filteredModelConfig !== null)
          ) }, busy ? t('panel.working') : t('panel.unifiedMigrateGo')),
        ],
      },
        h('div', { style: { fontSize: 12, color: T.labelSecondary, lineHeight: '18px' } }, t('panel.unifiedMigrateBody')),
        progress
          ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6, padding: '10px 12px', border: '0.5px solid ' + T.border, borderRadius: T.radius, background: T.bgLayer2 || 'transparent' } },
              h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 12, color: T.labelSecondary } },
                h('span', null, t('panel.umProgress')),
                h('span', null, progress.step + ' / ' + progress.total),
              ),
              h('div', { style: { fontSize: 12, color: T.labelPrimary || T.labelSecondary, fontWeight: 600 } }, progressLabel(progress.key)),
              h('div', { style: { height: 6, borderRadius: 3, background: T.border, overflow: 'hidden' } },
                h('div', { style: { height: '100%', width: (progress.total > 0 ? (progress.step / progress.total * 100) : 0) + '%', background: T.brand, transition: 'width 0.25s' } }),
              ),
            )
          : null,
        loading ? h('div', { style: { fontSize: 12, color: T.labelTertiary } }, t('panel.working')) : null,
        loadNotes ? h('div', { style: { fontSize: 11, color: T.labelTertiary } }, loadNotes) : null,

        // ---- sessions ----
        sectionBox(t('panel.sessionMigrate'), doSessions, setDoSessions,
          doSessions ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
            h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.sessionFrom')),
            h('div', { style: { display: 'flex', gap: 6 } },
              h(Button, { kind: sourceKind === 'workspace' ? 'primary' : 'default', onClick: () => setSourceKind('workspace') }, t('panel.thisWorkspace')),
              h(Button, { kind: sourceKind === 'local' ? 'primary' : 'default', onClick: () => setSourceKind('local') }, t('panel.localWorkspace')),
            ),
            h('div', { style: { maxHeight: 150, overflow: 'auto', border: '0.5px solid ' + T.border, borderRadius: T.radius, padding: 6 } },
              visibleSessions.length === 0 ? h('div', { style: { fontSize: 12, color: T.labelTertiary } }, t('panel.sessionNone')) : null,
              h('label', { style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 } },
                h('input', { type: 'checkbox', checked: visibleSessions.length > 0 && visibleSessions.every((s) => selSessions.includes(s.id)), onChange: (e) => { const ids = visibleSessions.map((s) => s.id); setSelSessions((prev) => e.target.checked ? [...new Set([...prev, ...ids])] : prev.filter((x) => !ids.includes(x))) } }),
                t('panel.sessionSelectAll'),
              ),
              h('label', { style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: T.labelSecondary } },
                h('input', { type: 'checkbox', checked: showUntitled, onChange: (e) => setShowUntitled(e.target.checked) }),
                t('panel.sessionShowUntitled'),
              ),
              visibleSessions.map((s) => h('label', { key: s.id, style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 } },
                h('input', { type: 'checkbox', checked: selSessions.includes(s.id), onChange: () => toggleSession(s.id) }),
                h('span', null, s.title && s.title !== '' ? s.title : t('panel.sessionNoTitle')),
                h('span', { style: { color: T.labelTertiary, fontFamily: T.mono, fontSize: 11 } }, ' · ' + String(s.id).slice(0, 8)),
              )),
            ),
            h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.sessionTo')),
            h('div', { style: { maxHeight: 90, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 3 } },
              destOptions.map((o) => h(Button, { key: o.key, kind: destKey === o.key ? 'primary' : 'default', onClick: () => setDestKey(o.key) }, o.label)),
            ),
            h('label', { style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 } },
              h('input', { type: 'checkbox', checked: move, onChange: (e) => setMove(e.target.checked) }),
              t('panel.sessionMove'),
            ),
            h(ExcludePicker, { t, value: exclude ?? [], onChange: setExclude }),
          ) : null,
        ),

        // ---- plugins ----
        sectionBox(t('panel.migratePlugins'), doPlugins, setDoPlugins,
          doPlugins ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
            h('div', { style: { fontSize: 11, color: T.labelTertiary } }, t('panel.migratePluginsBody')),
            localPlugins.length === 0
              ? h('div', { style: { fontSize: 12, color: T.labelTertiary } }, t('panel.migratePluginsNone'))
              : h('div', { style: { maxHeight: 150, overflow: 'auto', border: '0.5px solid ' + T.border, borderRadius: T.radius, padding: 6 } },
                  localPlugins.map((p) => h('label', { key: p.name, style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 } },
                    h('input', { type: 'checkbox', checked: selPlugins.includes(p.name), onChange: () => togglePlugin(p.name) }),
                    h('span', null, p.name),
                    h('span', { style: { color: T.labelTertiary, fontFamily: T.mono, fontSize: 11 } }, ' · ' + p.version),
                  )),
                ),
          ) : null,
        ),

        // ---- model ----
        sectionBox(t('panel.modelMigrate'), doModel, setDoModel,
          doModel ? (modelEntries.length === 0
            ? h('div', { style: { fontSize: 12, color: T.labelTertiary } }, t('panel.modelNone'))
            : h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
                h('div', { style: { fontSize: 11, color: T.labelTertiary } }, t('panel.modelSelectHint')),
                h('div', { style: { maxHeight: 180, overflow: 'auto', border: '0.5px solid ' + T.border, borderRadius: T.radius, padding: 6 } },
                  h('label', { style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, fontWeight: 600 } },
                    h('input', { type: 'checkbox', checked: selModels.length === modelEntries.length && modelEntries.length > 0, onChange: (e) => setSelModels(e.target.checked ? modelEntries.map((m) => m.key) : []) }),
                    t('panel.sessionSelectAll'),
                  ),
                  modelEntries.map((m) => h('label', { key: m.key, style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 } },
                    h('input', { type: 'checkbox', checked: selModels.includes(m.key), onChange: () => toggleModel(m.key) }),
                    h('span', null, m.name),
                    h('span', { style: { color: T.labelTertiary, fontFamily: T.mono, fontSize: 11 } }, ' · ' + m.provider + '/' + m.id),
                  )),
                ),
                h('div', { style: { fontSize: 11, color: T.labelTertiary } }, t('panel.modelCurrent') + ': ' + (modelConfig?.defaultModel?.provider ?? '—') + ' / ' + (modelConfig?.defaultModel?.model ?? '—')),
              )
          ) : null,
        ),

        err ? h('div', { style: { color: T.error, fontSize: 12 } }, err) : null,
      )
    }

    function SessionMigrateDialog({ t, volume, workspace, volumes, onClose, onDone }) {
      // A locked workspace must be verified BEFORE any session title is listed.
      const needsGate = workspace.passwordProtected === true
      const [verified, setVerified] = React.useState(!needsGate)
      const [gatePassword, setGatePassword] = React.useState('')
      const [accessPassword, setAccessPassword] = React.useState('')
      const [gateErr, setGateErr] = React.useState('')
      const [gateBusy, setGateBusy] = React.useState(false)
      const [sourceKind, setSourceKind] = React.useState('workspace')
      const [sessions, setSessions] = React.useState([])
      const [selected, setSelected] = React.useState([])
      const [showUntitled, setShowUntitled] = React.useState(false)
      const [destKey, setDestKey] = React.useState('')
      const [move, setMove] = React.useState(false)
      const [exclude, setExclude] = React.useState(null) // null = backend defaults
      const [busy, setBusy] = React.useState(false)
      const [err, setErr] = React.useState('')
      const sourceSpec = sourceKind === 'local'
        ? { kind: 'local' }
        : { kind: 'portable', root: volume.root, id: workspace.id }
      const destOptions = []
      for (const v of volumes || []) {
        for (const w of (v.workspaces || [])) {
          // Never offer the very workspace we are copying from as a destination.
          if (sourceKind === 'workspace' && v.root === volume.root && w.id === workspace.id) continue
          destOptions.push({ key: v.root + '::' + w.id, label: v.root + ' / ' + w.name, spec: { kind: 'portable', root: v.root, id: w.id } })
        }
      }
      if (sourceKind !== 'local') destOptions.push({ key: 'local', label: t('panel.localWorkspace'), spec: { kind: 'local' } })
      const dest = destOptions.find((o) => o.key === destKey)
      const verifyGate = async () => {
        if (gateBusy) return
        setGateBusy(true); setGateErr('')
        try {
          await request('/password/verify', { root: volume.root, id: workspace.id, password: gatePassword })
          setAccessPassword(gatePassword)
          setVerified(true)
        } catch (e) { setGateErr(errorMessageOf(e, t)) }
        finally { setGateBusy(false) }
      }
      React.useEffect(() => {
        if (!verified) return
        let alive = true
        setSessions([]); setSelected([]); setErr('')
        request('/sessions/list', { source: sourceSpec, password: accessPassword })
          .then((r) => { if (alive) setSessions(Array.isArray(r.sessions) ? r.sessions : []) })
          .catch((e) => { if (alive) setErr(errorMessageOf(e, t)) })
        request('/sessions/excludes', {}, 30000)
          .then((r) => { if (alive && Array.isArray(r.defaults)) setExclude(r.defaults.map((x) => String(x).toLowerCase())) })
          .catch(() => {})
        return () => { alive = false }
      }, [sourceKind, verified, accessPassword])
      const toggle = (id) => setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])
      const titled = React.useMemo(
        () => sessions.filter((s) => typeof s.title === 'string' && s.title.trim() !== ''),
        [sessions],
      )
      const visible = showUntitled ? sessions : titled
      const toggleUntitled = (checked) => {
        setShowUntitled(checked)
        if (!checked) {
          const untitledIds = new Set(sessions.filter((s) => !(typeof s.title === 'string' && s.title.trim() !== '')).map((s) => s.id))
          setSelected((prev) => prev.filter((id) => !untitledIds.has(id)))
        }
      }
      const submit = async () => {
        if (busy || selected.length === 0 || dest === undefined) return
        setBusy(true); setErr('')
        try {
          const r = await request('/sessions/migrate', { source: sourceSpec, target: dest.spec, sessionIds: selected, move, password: accessPassword, exclude: exclude === null ? undefined : exclude })
          const detail = t('panel.sessionMigratedDetail')
            .replace('{count}', String(r.moved ?? 0))
            .replace('{files}', String(r.projectFiles ?? 0))
            .replace('{attachments}', String(r.attachmentFiles ?? 0))
            .replace('{paths}', String(r.rebased ?? 0))
          await onDone(detail)
        } catch (e) { setErr(errorMessageOf(e, t)) }
        finally { setBusy(false) }
      }
      if (!verified) {
        return h(Modal, {
          title: t('panel.sessionVerifyTitle'), onClose, width: 420,
          footer: [
            h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
            h(Button, { key: 'ok', kind: 'primary', onClick: () => void verifyGate(), disabled: gateBusy }, gateBusy ? t('panel.working') : t('panel.sessionVerifyGo')),
          ],
        },
          h('div', { style: { fontSize: 12, color: T.labelSecondary, lineHeight: '20px' } }, t('panel.sessionVerifyBody')),
          h(Field, { label: t('panel.workspacePassword') }, h(PasswordField, { t, value: gatePassword, onChange: setGatePassword, autoFocus: true, placeholder: t('panel.workspacePasswordPlaceholder'), onEnter: () => void verifyGate() })),
          gateErr ? h('div', { style: { color: T.error, fontSize: 12 } }, gateErr) : null,
        )
      }
      return h(Modal, {
        title: t('panel.sessionMigrateTitle'), onClose, width: 540,
        footer: [
          h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
          h(Button, { key: 'ok', kind: 'primary', onClick: () => void submit(), disabled: busy || selected.length === 0 || dest === undefined }, busy ? t('panel.working') : t('panel.sessionMigrateGo')),
        ],
      },
        h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.sessionMigrateBody')),
        h('div', { style: { fontSize: 12, color: T.labelTertiary, lineHeight: '18px' } }, t('panel.sessionMigrateRebase')),
        h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.sessionFrom')),
        h('div', { style: { display: 'flex', gap: 6 } },
          h(Button, { kind: sourceKind === 'workspace' ? 'primary' : 'default', onClick: () => setSourceKind('workspace') }, t('panel.thisWorkspace')),
          h(Button, { kind: sourceKind === 'local' ? 'primary' : 'default', onClick: () => setSourceKind('local') }, t('panel.localWorkspace')),
        ),
        h('div', { style: { display: 'flex' } },
          h('label', { style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: T.labelSecondary } },
            h('input', {
              type: 'checkbox',
              checked: visible.length > 0 && selected.length === visible.length && visible.every((s) => selected.includes(s.id)),
              onChange: (e) => {
                const visibleIds = visible.map((s) => s.id)
                setSelected((prev) => e.target.checked
                  ? [...new Set([...prev, ...visibleIds])]
                  : prev.filter((id) => !visibleIds.includes(id)))
              },
            }),
            t('panel.sessionSelectAll'),
          ),
          h('label', { style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: T.labelSecondary, marginLeft: 12 } },
            h('input', { type: 'checkbox', checked: showUntitled, onChange: (e) => toggleUntitled(e.target.checked) }),
            t('panel.sessionShowUntitled'),
          ),
        ),
        visible.length === 0
          ? h('div', { style: { fontSize: 12, color: T.labelTertiary } }, t('panel.sessionNone'))
          : null,
        visible.map((s) => h('label', { key: s.id, style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 } },
          h('input', { type: 'checkbox', checked: selected.includes(s.id), onChange: () => toggle(s.id) }),
          h('span', null, s.title && s.title !== '' ? s.title : t('panel.sessionNoTitle')),
          h('span', { style: { color: T.labelTertiary, fontFamily: T.mono, fontSize: 11 } }, ' · ' + String(s.id).slice(0, 8)),
        )),
        h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.sessionTo')),
        h('div', { style: { maxHeight: 110, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 3 } },
          destOptions.map((o) => h(Button, { key: o.key, kind: destKey === o.key ? 'primary' : 'default', onClick: () => setDestKey(o.key) }, o.label)),
        ),
        h('label', { style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 } },
          h('input', { type: 'checkbox', checked: move, onChange: (e) => setMove(e.target.checked) }),
          t('panel.sessionMove'),
        ),
        h(ExcludePicker, { t, value: exclude ?? [], onChange: setExclude }),
        err ? h('div', { style: { color: T.error, fontSize: 12 } }, err) : null,
      )
    }

    /** Backup list, retention settings, manual backup and guarded restore (0.1.3). */
    function BackupDialog({ t, volume, workspace, volumes, onClose, onDone }) {
      const RESTORE_PHRASE = t('panel.restorePhraseHint')
      const [max, setMax] = React.useState('5')
      const [auto, setAuto] = React.useState(false)
      const [keepRunning, setKeepRunning] = React.useState(true)
      const [backups, setBackups] = React.useState([])
      const [backupDir, setBackupDir] = React.useState('')
      const [destKey, setDestKey] = React.useState(volume.root + '::' + workspace.id)
      const [typed, setTyped] = React.useState('')
      const [password, setPassword] = React.useState('')
      const [backupPassword, setBackupPassword] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [err, setErr] = React.useState('')
      const [msg, setMsg] = React.useState('')
      const destOptions = []
      for (const v of volumes || []) {
        for (const w of (v.workspaces || [])) {
          destOptions.push({ key: v.root + '::' + w.id, label: v.root + ' / ' + w.name, root: v.root, id: w.id })
        }
      }
      const dest = destOptions.find((o) => o.key === destKey)
      const refresh = () => request('/backups', { roots: (volumes || []).map((v) => v.root) })
        .then((r) => {
          const list = Array.isArray(r.backups) ? r.backups : []
          const roots = (volumes || []).map((v) => v.root)
          setBackups(list.map((b) => {
            const d = String(b.dir ?? '').replace(/\\/g, '/').toLowerCase()
            const owner = roots.find((rt) => d.startsWith(String(rt).replace(/\\/g, '/').toLowerCase()))
            return { ...b, root: b.root ?? owner ?? volume.root }
          }))
        }).catch(() => {})
      React.useEffect(() => {
        request('/settings', {}).then((r) => {
          setMax(String(r.maxBackups ?? 5))
          setAuto(!!r.autoBackup)
          setKeepRunning(r.keepRunningOnHostClose !== false)
        }).catch(() => {})
        refresh()
      }, [])
      const saveSettings = async () => {
        if (busy) return
        setBusy(true); setErr(''); setMsg('')
        try { await request('/settings', { maxBackups: Number(max) || 5, autoBackup: auto, keepRunningOnHostClose: keepRunning }); setMsg(t('panel.settingsSaved')) }
        catch (e) { setErr(errorMessageOf(e, t)) } finally { setBusy(false) }
      }
      const makeBackup = async () => {
        if (busy) return
        setBusy(true); setErr(''); setMsg('')
        try { await request('/backup/create', { root: volume.root, id: workspace.id, kind: 'manual', password: backupPassword }); setMsg(t('panel.backupDone')); await refresh() }
        catch (e) { setErr(errorMessageOf(e, t)) } finally { setBusy(false) }
      }
      const kindLabel = (k) => k === 'auto' ? t('panel.backupKindAuto') : k === 'pre-restore' ? t('panel.backupKindPre') : t('panel.backupKindManual')
      const revealBackup = async (b) => {
        try {
          await request('/backup/reveal', { root: b.root, dir: b.dir })
        } catch (e) { setErr(errorMessageOf(e, t)) }
      }
      const restore = async () => {
        if (busy || typed !== RESTORE_PHRASE || backupDir === '' || dest === undefined) return
        setBusy(true); setErr('')
        try {
          await request('/restore', { root: dest.root, id: dest.id, backupDir, confirmPhrase: typed, password })
          await onDone(t('panel.restoreDone'))
        } catch (e) { setErr(errorMessageOf(e, t)) } finally { setBusy(false) }
      }
      return h(Modal, {
        title: t('panel.backupTitle'), onClose, width: 560,
        footer: [
          h(Button, { key: 'cancel', onClick: onClose }, t('panel.cancel')),
          h(Button, { key: 'ok', kind: 'danger', onClick: () => void restore(), disabled: busy || typed !== RESTORE_PHRASE || backupDir === '' || dest === undefined }, busy ? t('panel.working') : t('panel.restoreNow')),
        ],
      },
        h('div', { style: { display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' } },
          h(Field, { label: t('panel.maxBackupCount') }, h(TextField, { value: max, onChange: setMax, type: 'number' })),
          h('label', { style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 } },
            h('input', { type: 'checkbox', checked: auto, onChange: (e) => setAuto(e.target.checked) }),
            t('panel.autoBackup'),
          ),
          h('label', { style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, flexBasis: '100%' } },
            h('input', { type: 'checkbox', checked: keepRunning, onChange: (e) => setKeepRunning(e.target.checked) }),
            t('panel.keepRunningHint'),
          ),
          h(Button, { onClick: () => void saveSettings(), disabled: busy }, t('panel.saveSettings')),
          h(Button, { onClick: () => void makeBackup(), disabled: busy }, t('panel.backupNow')),
        ),
        workspace.passwordProtected === true
          ? h(Field, { label: t('panel.workspacePassword') }, h(PasswordField, { t, value: backupPassword, onChange: setBackupPassword, placeholder: t('panel.workspacePasswordPlaceholder') }))
          : null,
        h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.backupList')),
        h('div', { style: { maxHeight: 150, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 3 } },
          backups.length === 0 ? h('div', { style: { fontSize: 12, color: T.labelTertiary } }, t('panel.backupEmpty')) : null,
          backups.map((b) => h('div', { key: b.dir, style: { display: 'flex', gap: 4, alignItems: 'center' } },
            h(Button, { kind: backupDir === b.dir ? 'primary' : 'default', onClick: () => setBackupDir(b.dir) },
              (b.name || b.workspaceId) + ' · ' + kindLabel(b.kind) + ' · ' + new Date(b.createdAt).toLocaleString() + ' · ' + (b.files ?? 0) + (b.zip === true ? ' · ZIP' : '')),
            h(Button, { onClick: () => void revealBackup(b), title: b.dir }, t('panel.backupOpenPath')),
          )),
        ),
        h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.restoreTo')),
        h('div', { style: { maxHeight: 90, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 3 } },
          destOptions.map((o) => h(Button, { key: o.key, kind: destKey === o.key ? 'primary' : 'default', onClick: () => setDestKey(o.key) }, o.label)),
        ),
        h('div', { style: { fontSize: 12, color: T.warn } }, t('panel.restoreWarning')),
        h('div', { style: { fontSize: 12, color: T.labelSecondary } }, t('panel.restorePhrase')),
        h('div', { style: { padding: '6px 10px', borderRadius: T.radius, background: T.bgLayer2, font: '12px/18px ' + T.mono, userSelect: 'none' } }, RESTORE_PHRASE),
        h(Field, { label: t('panel.restorePhraseLabel') }, h(TextField, { value: typed, onChange: setTyped, placeholder: RESTORE_PHRASE })),
        h(Field, { label: t('panel.restorePasswordLabel') }, h(PasswordField, { t, value: password, onChange: setPassword, placeholder: t('panel.restorePasswordPlaceholder') })),
        msg ? h('div', { style: { color: T.success, fontSize: 12 } }, msg) : null,
        err ? h('div', { style: { color: T.error, fontSize: 12 } }, err) : null,
      )
    }
    const inject = ['slots', 'locale']

    /**
     * Client plugin body: dictionaries first, then the two registrations. Each
     * registration is guarded so a Host without the slot keeps the page booting.
     * @param {object} ctx - client root context.
     */
    function apply(ctx) {
      try {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'portable-workspace: dictionaries')
      } catch (error) {
        console.warn('portable-workspace: dictionary registration failed:', error)
      }

      try {
        ctx.slots.inject('main', () =>
          ctx.slots.register(
            { name: 'main', key: PANEL_ID, locale: NS },
            WorkspacePanel,
          ),
        )
      } catch (error) {
        console.warn('portable-workspace: main panel registration failed:', error)
      }

      try {
        const t = typeof ctx.locale?.bind === 'function' ? ctx.locale.bind(NS) : (key) => zh[key] ?? key
        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            {
              name: 'sidebar.panellist',
              id: PANEL_ID,
              order: 6,
              locale: NS,
              label: () => t('panel.title'),
            },
            ({ size }) => h(Icon, { size: size ?? 16 }),
          ),
        )
      } catch (error) {
        console.warn('portable-workspace: sidebar row registration failed:', error)
      }
    }

    return { inject, apply, name: NS }
  },
})
