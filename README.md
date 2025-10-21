# HUNTER

> 基于 Vue3 + Vite + Bulma + Cloudflare Worker 后端 + Shodan API
> 支持 IP、域名、Shodan 语法搜索与可视化查询

## 功能特性

* 支持 Shodan 高级语法搜索
* 查询 IP/域名基础信息、端口、服务、漏洞（CVE）等
* 点击 IP/域名可进行深度溯源
* 云端 API 速率限制（每分钟3次，防止滥用）
* 适配 PC 与移动端
* 动态美化界面，附炫酷动画
* IP位置泄露检测（仅供参考），地图显示，漏洞详情查询，域名Whois查询
## 快速使用

### 1. 部署前端


一键部署到vercel[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/macklee6/hunter)

添加环境变量
VITE_ACCESS_TOKEN 对应后端密码
VITE_API_BASE_URL 后端api链接
VITE_WHOIS_TOKEN

### 2. 部署 Cloudflare Worker 后端

ALLOWED_ORIGIN = "https://你的前端域名"
ACCESS_TOKEN = "你的自定义访问Token"
SHODAN_API_KEY = "你的Shodan API Key"
CACHE_KV
APP_PASSWORD
JWT_SECRET
LOGIN_RATELIMITER

一键部署到cloudflare[![Deploy to Cloudflare Workers](https://deploy.workers.cloudflare.com/button?projectName=shodan)](https://deploy.workers.cloudflare.com/?url=https://github.com/macklee6/shodan)
设置好上面的变量

---


## 免责声明 Disclaimer

本项目仅用于网络空间测绘与安全研究、教学及个人学习目的。
**严禁用于未授权的渗透、攻击、信息窃取等违法违规用途。**
使用本项目所带来的任何法律风险及后果，由使用者本人承担，项目开发者不承担任何责任。

This project is intended for cybersecurity research, educational, and personal learning purposes **only**.
**Any unauthorized scanning, penetration, exploitation, or other illegal activity is strictly prohibited.**
All consequences and legal responsibilities arising from the use of this project shall be borne by the user. The developers assume no liability.

---

