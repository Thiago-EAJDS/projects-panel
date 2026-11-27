---
# Copy this file to <slug>.md (files starting with "_" are ignored by the build).
# Every field is validated in src/content.config.ts; the build FAILS on any error.
title: Nome do Projeto
slug: nome-do-projeto # kebab-case; URL: /projetos/<slug> and /en/projects/<slug>
summary:
  pt: Uma frase sobre o que o projeto faz.
  en: One sentence about what the project does.
tags: [astro, typescript]
platforms: [windows, linux] # windows | linux | macos | android | ios | web | cli
license: MIT
repoUrl: https://github.com/Thiago-EAJDS/nome-do-projeto # https + allowlisted domain
downloadUrl: https://github.com/Thiago-EAJDS/nome-do-projeto/releases/latest
version: 1.0.0
updatedAt: 2026-11-27
screenshots:
  # src is relative to this file; put images in src/content/projects/<slug>/
  # - src: ./nome-do-projeto/tela-1.png
  #   alt:
  #     pt: Tela principal mostrando a lista de tarefas
  #     en: Main screen showing the task list
featured: false
status: ativo # ativo | beta | arquivado
# disclaimer:
#   pt: Projeto não afiliado à Empresa X.
#   en: Not affiliated with Company X.
ads: true # false = no ads on this project's page
---

## pt

Descrição em português (Markdown). Sem HTML cru: tudo passa por rehype-sanitize.

## en

English description (Markdown). No raw HTML: everything goes through rehype-sanitize.
