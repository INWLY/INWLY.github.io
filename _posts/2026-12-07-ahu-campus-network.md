---
title: "Building an Auto-Login Helper for AHU Campus Network"
title_zh: "我给安大做了一个校园网自动登录助手"
title_en: "Building an Auto-Login Helper for AHU Campus Network"
subtitle: "From a dropped remote session to getting caught off guard by a campus auth update"
subtitle_zh: "从远程断线折腾出的小工具，到发完没几天就被认证改版背刺"
subtitle_en: "From a dropped remote session to getting caught off guard by a campus auth update"
date: 2026-12-07 12:00:00 +0800
author: "Wentao Ruan"
lang: en
default_lang: en
---

<div data-lang="en" markdown="1">

If you spend enough time at Anhui University, you eventually run into a uniquely frustrating kind of deadlock: you are already back in your dorm, a job is still running on your lab PC, and your remote desktop suddenly freezes. Nine times out of ten, the campus network dropped again. And to log back in remotely and fix it, the offline machine would first need to get back online.

## It started with a dropped remote session

At first, I tried a few auto-reconnect scripts I found online. Tweaking the code worked fine for me, but sharing a raw script with labmates who rarely touch the terminal was a different story—explaining where to edit credentials, how to run it without closing the console window, and how to make it launch on startup took more time than the script saved.

So I threw together a small double-click GUI utility instead: **AHU CampusNetwork**, built specifically for AHU's wired campus network.

I kept the interface minimal—just the toggles people actually need: save credentials once, turn on auto-start, let it quietly reconnect in the background whenever the link drops, and log out the local session cleanly when needed. The initial Windows portable build weighed in at around 170 KB with roughly 10 MB of memory usage, keeping its config file right next to the executable. No installer, no clutter—if you ever stop using it, just quit and delete the folder.

## Shipping software for classmates for the first time

Once it felt solid, I open-sourced it on GitHub and posted a short walkthrough on Xiaohongshu. It was the first time I had turned a "just make my own life easier" script into something packaged for other students on campus.

Writing a script for yourself is forgiving—when something breaks, you know where to look. Shipping for someone else forces you to trace every step from scratch: download, unzip, double-click, enter credentials, connect. Seeing classmates actually use it and message that they no longer had to walk back to the lab late at night just to click "Login" felt surprisingly rewarding.

## Then the campus auth changed days later

The good mood did not last long. Shortly after release, the campus network updated its authentication flow, and the old login logic broke overnight.

Honestly, I felt pretty bad about it. People downloaded the tool to save themselves a headache, only to spend time setting it up and still fail to connect. I jumped back in to inspect the new flow, patch the helper, and push out an updated release.

When a script lives only on your own machine, "it works on my PC" is the finish line. Once other people rely on it, keeping up when the environment shifts—and making sure users can actually find the fix—matters just as much as the first release. Thanks to everyone who tried it out and reported issues; I will keep maintaining it as smoothly as I can.

[Source on GitHub](https://github.com/INWLY/AHU-CampusNetwork) · [Download Releases](https://github.com/INWLY/AHU-CampusNetwork/releases)

</div>

<div data-lang="zh" markdown="1" hidden>

在安大待久了，最让人血压升高的一件事大概是：人已经回宿舍了，实验室的电脑还在跑程序，远程桌面突然卡死——不用猜，多半又是校园网掉线了。最荒诞的地方在于，你想远程连回去看看怎么回事，前提是那台断了网的电脑得先自己连上网。

## 从一次远程断线开始

一开始我也从网上找了几份自动重连脚本。对自己来说凑合改改参数就能跑，可一旦发给平时不太碰命令行的同学，事情就变得很麻烦：得一步步解释去哪儿改配置文件、怎么在终端里跑起来、关掉黑框会不会直接退出、开机又要怎么自启。

想想干脆一劳永逸，自己手搓一个双击就能打开的图形界面工具——**AHU 校园网自动登录助手**，专门伺候安大的有线校园网。

没往里塞花里胡哨的功能，就留了几个真能用上的开关：填好账号密码存下来，勾选开机自启，掉线之后自己在后台默默重连；想主动下线换设备的时候，点一下就能把本机会话注销掉。最初的 Windows 便携版做得很克制，本体大概 170 KB，常驻内存 10 MB 左右，配置文件就乖乖躺在程序同级目录里，不写注册表也不乱拉垃圾。哪天不用了，退出后直接把整个文件夹删掉就行。

## 第一次正儿八经给同学做软件

写完之后我把代码开源放到了 GitHub，顺手也在小红书发了篇帖子。说实话，这是我第一次把一个“本来只图自己省事”的小工具，真正打包给学校里的陌生同学用。

自己写脚本的时候，报错了瞄一眼堆栈就知道哪儿抽风了；换成面向别人，你得逼着自己从零走一遍：下载、解压、双击、填账号、点登录，中间但凡哪一步提示不够明白，别人可能就直接关掉不试了。后来看到陆陆续续有同学下载、私信说终于不用大晚上往实验室跑了，那种感觉还挺微妙的——比自己跑通一个实验还开心一点。

## 没高兴几天，学校把认证改了

好景不长。帖子发出去没多久，校园网的认证方式突然变了，原来的登录逻辑直接全线失效。

那几天心里其实挺过意不去的：大家本来就是图省心才下的工具，结果照着说明配了半天还是连不上，反倒多折腾了一轮。我赶紧重新抓包、适配新的认证流程，把更新推了上去。

以前写脚本，只要在我自己电脑上跑起来就算大功告成；这次算是实打实踩了一脚坑——工具一旦交到别人手里，最怕的不是写不出第一版，而是环境一变，用着的人不知道发生了什么、也不知道去哪儿下新版。很感谢愿意试用的同学，既然已经开了这个头，后面也会尽量把这件小事维护好。

[GitHub 源码](https://github.com/INWLY/AHU-CampusNetwork) · [下载发布版本](https://github.com/INWLY/AHU-CampusNetwork/releases)

</div>
