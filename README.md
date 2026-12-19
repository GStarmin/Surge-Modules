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

## 扫码导入

| 美团外卖去开屏广告 | 高频广告统计请求静默拦截 |
| :---: | :---: |
| <img src="qr/Meituan-Splash.png" width="260" alt="美团外卖去开屏广告"> | <img src="qr/AdMetrics-Drop.png" width="260" alt="高频广告统计请求静默拦截"> |

| anti-AD 广告过滤 | 知乎去广告（内置重写） |
| :---: | :---: |
| <img src="qr/Anti-AD.png" width="260" alt="anti-AD 广告过滤"> | <img src="qr/Zhihu-Native.png" width="260" alt="知乎去广告（内置重写）"> |


## 使用与更新

- 美团模块与其他美团去广告规则请只启用一份，避免相同请求收到不同的本地响应。
- 静默拦截可与 anti-AD 并用，四条精确域名规则使用预匹配。作用范围为所有 App。
- 使用知乎内置重写版时，请关闭旧的知乎去广告模块。该版本会对知乎子域名启用 MITM 匹配。
- 模块链接跟随本仓库的 `main` 分支。仓库更新后可在 Surge 刷新已安装模块。上游作者改动不会自动合入本仓库。

## 来源与许可

- 美团模块基于奶思（fmz200）的 [美团 & 美团外卖](https://github.com/fmz200/wool_scripts/blob/0cf9c3c5167584d3a4103acc715d7d17963e7abb/Surge/module/split/partM/Meituan-MeituanWaimai.sgmodule)。2026-12-19 调整品牌图片响应及模块说明，保留其他匹配范围。该模块沿用上游 [GPL-3.0](LICENSES/GPL-3.0.txt)。
- [anti-AD](https://github.com/privacy-protection-tools/anti-AD) 的规则由上游维护，本仓库只包含 [官方域名集](https://anti-ad.net/surge2.txt) 的引用配置。
- 知乎模块基于[原模块](https://son.zhiaon.top/m/module-9.sgmodule)的静态规则，参考[奶思的知乎接口字段](https://github.com/fmz200/wool_scripts/blob/main/Scripts/zhihu/zhihu.js)，2026-12-19 用内置 JSON 重写替代外部脚本。
