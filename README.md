# 핀셋 (Pincet) · US Equity & Deep Tech Research Archive

> 환상을 걷어내고, 병목과 숫자만 집어 읽다.

`핀셋(Pincet)`은 1.8~3.5만 자 심층 기술 아티클(`.md`), 고해상도 차트(`.png`), 기관급 심층 리포트(`.pdf`), 그리고 거시·시장 전략 브리핑을 깨짐 없이 발행·아카이빙하는 Next.js 기반 웹 아카이브입니다.

## 새 리포트 발행 방법 (1분 워크플로우)

1. `content/reports/<slug>/index.md`에 마크다운 원고를 넣고 상단에 메타데이터(YAML Frontmatter)를 적습니다.
2. 해당 리포트의 차트 PNG와 PDF 파일을 `public/reports/<slug>/` 폴더에 넣습니다.
   - 본문 안의 `../charts/파일명.png` 경로는 자동으로 `/reports/<slug>/파일명.png`로 매핑되므로 원고 이미지 경로를 수정할 필요가 없습니다.
   - `public/reports/<slug>/` 안에 `.pdf` 파일이 있으면 상단에 **내장 PDF 미리보기 + 다운로드 카드**가 자동으로 생성됩니다.
3. `git add . && git commit -m "publish: <리포트명>" && git push` 하면 Vercel에 자동 배포됩니다.

## 로컬 실행

```bash
npm install
npm run dev
```

## 이메일 구독 폼 연동 (선택)

Vercel 환경 변수에 `NEXT_PUBLIC_SUBSCRIBE_ENDPOINT`를 설정하면 구독 폼이 Buttondown / Formspree / 자체 Webhook으로 바로 연결됩니다.
