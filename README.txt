三 AI 回答比較器

啟動方式：
1. 安裝 Node.js 18+
2. 在專案資料夾執行：npm install
3. 複製 .env.example 為 .env
4. 在 .env 填入你的 OPENAI_API_KEY、ANTHROPIC_API_KEY、GEMINI_API_KEY
5. 執行：npm start
6. 瀏覽器打開：http://localhost:3000

功能：
- 同時把同一個問題送給 Gemini / ChatGPT / Claude
- 用三欄視窗顯示結果
- 任一模型失敗時，其餘模型仍會正常顯示

你可以再加上的功能：
- 串流輸出
- Markdown 渲染
- 對話紀錄
- Token / 成本統計
- 匯出比較結果
