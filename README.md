# FireGun-32v

Jogo 3D web do FireGun-32v com contas, progresso salvo e ranking global.

## Desenvolvimento

Abra `index.html` por um servidor HTTP local, por exemplo:

```bash
python3 -m http.server 8000
```

O cliente usa as funções RPC já aplicadas no projeto Supabase `cidade-livre`. O jogo continua funcionando localmente sem login; ao entrar ou criar uma conta, o progresso atual passa a ser salvo na nuvem e o ranking global fica disponível no botão **Ranking**.
