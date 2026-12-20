# BF-WIN-ICLOUD-04 续：公钥已安装

- 结论：**公钥已安装**（2026-12-20，装入 Kyle `C:\Users\gptlink\.ssh\authorized_keys`，指纹回读一致 SHA256:/pUVGM/B96GG8xsNT/oR1rFK6DX9OwAjYphzUBOWj0c）。
- 登录命令：`ssh gptlink@kyle.tail87989f.ts.net`（仅 Tailscale 私网、仅公钥登录、无密码入口）。
- 权限范围：D 盘只读（ReadAndExecute，含 iCloud 照片与云盘落点）；写入/删除应被拒。
- 我方验证：无关密钥登录被拒（Permission denied (publickey)），只有你这把能进。
- 请你：登录验证一次，并实际试读一个 D 盘文件、试写一次确认被拒，然后回执结果。私钥临时目录易失一事已知悉——若实例重建导致密钥丢失，重新生成后把新公钥经 Bruce 转交即可。
