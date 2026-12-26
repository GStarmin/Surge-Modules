# Surge Modules

适用于 Surge iOS 的独立模块，可以按需启用。

## 安装

用 iPhone 相机扫描对应二维码，或复制模块名称指向的 Raw 链接，在 Surge 模块页面从 URL 安装。确认模块名称和规则后启用。迁移时避免同时启用同一模块的两个版本。

| 模块 | 需要开启 | 功能 |
| --- | --- | --- |
| [美团外卖去开屏广告](https://raw.githubusercontent.com/GStarmin/Surge-Modules/main/modules/Meituan-Splash.sgmodule) | MITM、HTTP 重写 | 原品牌图片规则改为返回空的 HTTP 404，禁用该响应的缓存。 |
| [高频广告统计请求静默拦截](https://raw.githubusercontent.com/GStarmin/Surge-Modules/main/modules/AdMetrics-Drop.sgmodule) | 规则模式 | 用 REJECT-DROP 提前匹配友盟、秒针、广点通的 4 个域名。若出现明显等待，可停用本模块。 |
| [anti-AD 广告过滤](https://raw.githubusercontent.com/GStarmin/Surge-Modules/main/modules/Anti-AD.sgmodule) | 规则模式 | 引用 anti-AD 官方域名集。更新间隔设为 24 小时，仅针对外部域名集。 |
| [知乎去广告（内置重写）](https://raw.githubusercontent.com/GStarmin/Surge-Modules/main/modules/Zhihu-Native.sgmodule) | MITM、HTTP 重写，iOS 版 Surge 5.14 或更高 | 使用内置 jq 处理推荐流和热榜等 JSON 响应，保留开屏静态规则，无远程脚本依赖。 |
| [京东比价（图文详情）](https://raw.githubusercontent.com/GStarmin/Surge-Modules/main/modules/JD-Price.sgmodule) | MITM、脚本、慢慢买 App | 在商品「详情」中异步展示历史价。[首次设置](#京东比价首次设置) |

## 扫码导入

| 美团外卖去开屏广告 | 高频广告统计请求静默拦截 |
| :---: | :---: |
| <img src="qr/Meituan-Splash.png" width="260" alt="美团外卖去开屏广告"> | <img src="qr/AdMetrics-Drop.png" width="260" alt="高频广告统计请求静默拦截"> |

| anti-AD 广告过滤 | 知乎去广告（内置重写） |
| :---: | :---: |
| <img src="qr/Anti-AD.png" width="260" alt="anti-AD 广告过滤"> | <img src="qr/Zhihu-Native.png" width="260" alt="知乎去广告（内置重写）"> |

### 京东比价首次设置

1. 在 Surge 中从 URL 安装[京东比价（图文详情）](https://raw.githubusercontent.com/GStarmin/Surge-Modules/main/modules/JD-Price.sgmodule)。已安装本仓库版本的用户直接更新至 1.1.0 或以上。开启 MITM 和脚本，停用其他京东比价模块，可保留京东去广告。
2. 已有可用的慢慢买登录数据时，保持默认值 `MMB_SETUP=0`，直接查看商品「详情」。首次使用或登录状态失效时，在本模块参数中将 `MMB_SETUP` 临时改为 `1` 并保存。仅限在自己的设备上操作，参数中不要填写账号或密码。
3. 登录慢慢买 App 并打开「我的」。看到「获取登录数据成功」通知后，将 `MMB_SETUP` 改回 `0` 并保存。返回京东商品的「详情」，在「商品介绍」附近查看历史价。

初始化期间，模块额外解密 `apapia-sqk-weblogic.manmanbuy.com`。固定版本的[上游脚本](https://github.com/linnux-x/surge/blob/490f2b22b47ebb2a4864727bcafa7fab0acba999/Module/jd_price.js)会把指定请求的完整正文（含登录信息）保存在本机 Surge 脚本存储中。其他脚本可能读取这些数据，请只启用可信脚本。改回 `0` 会停用初始化规则并撤销本模块对该域名的 MITM 添加，保留已保存的数据。

- 日常模式只为 `in.m.jd.com` 添加 MITM。加载图文详情后，卡片会额外请求一次同域商品页，不附带京东 Cookie、原查询参数或来源页。查价时，上游脚本使用本机登录数据，向慢慢买提交商品的公开链接。
- 同一网页会话中最多暂存 12 件商品的编号、查价时间和价格表，10 分钟内可复用。点击「刷新价格」可重新查询。卡片等待 15 秒后提示重试，已经发出的上游请求可能仍在运行。
- 仅支持使用 `/product/graphext/数字.html` 的 HTTPS 图文页。原生详情页、未经过 Surge 的缓存页面、禁止执行内联脚本的页面或超过 5 MiB 的响应可能无法显示比价。模块不修改网页的安全策略。

## 使用与更新

- 美团模块与其他美团去广告规则请只启用一份，避免相同请求收到不同的本地响应。
- 静默拦截可与 anti-AD 并用，四条精确域名规则使用预匹配。作用范围为所有 App。
- 使用知乎内置重写版时，请关闭旧的知乎去广告模块。该版本会对知乎子域名启用 MITM 匹配。
- 为减少知乎热启动开屏广告，模块会拦截所有 App 对 `p4-lm.adukwai.com` 的请求。此规则仅匹配该域名，保留 `picx.zhimg.com` 的图片加载。
- 模块链接跟随本仓库的 `main` 分支。仓库更新后可在 Surge 刷新已安装模块。上游作者改动不会自动合入本仓库。

## 来源与许可

- 美团模块基于奶思（fmz200）的 [美团 & 美团外卖](https://github.com/fmz200/wool_scripts/blob/0cf9c3c5167584d3a4103acc715d7d17963e7abb/Surge/module/split/partM/Meituan-MeituanWaimai.sgmodule)。2026-12-19 调整品牌图片响应及模块说明，保留其他匹配范围。该模块沿用上游 [GPL-3.0](LICENSES/GPL-3.0.txt)。
- [anti-AD](https://github.com/privacy-protection-tools/anti-AD) 的规则由上游维护，本仓库只包含 [官方域名集](https://anti-ad.net/surge2.txt) 的引用配置。
- 知乎模块基于[原模块](https://son.zhiaon.top/m/module-9.sgmodule)的静态规则，参考[奶思的知乎接口字段](https://github.com/fmz200/wool_scripts/blob/main/Scripts/zhihu/zhihu.js)，2026-12-19 用内置 JSON 重写替代外部脚本。
- 京东比价的展示脚本由本仓库实现。初始化和查价沿用 [linnux-x/surge 的固定版本](https://github.com/linnux-x/surge/blob/490f2b22b47ebb2a4864727bcafa7fab0acba999/Module/jd_price.js)，上游基于 [wf021325/qx](https://github.com/wf021325/qx/blob/main/js/jd_price.js)。本仓库仅引用上游脚本，接口变更时需重新核对版本。
