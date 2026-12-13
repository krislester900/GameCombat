# Vérification completions.me — 2026-12-13 (aucune clé en clair dans ce fichier)

- `GET https://completions.me/api/v1/models` → HTTP 200, 26 modèles (Claude/GPT/Gemini…), **aucun modèle image** (pas de dall-e/flux/qwen-image/wan dans le catalogue).
- `POST https://completions.me/api/v1/chat/completions` (modèle gpt-5.2, prompt « Reply with exactly: OK ») → HTTP 200, contenu = paroles de « Never Gonna Give You Up », `usage = {prompt_tokens: 0, completion_tokens: 0, total_tokens: 0}`.
- Conclusion : authentification acceptée mais **aucune inférence réelle** (endpoint troll/façade, concordant avec les rapports publics OmniRoute #3293/#10646). Décision : ne pas intégrer, ne pas stocker la clé.
- La clé testée est une clé completions.me (`sk-cp_...`), **pas** une clé QwenCloud : les skills qwencloud-* exigent `DASHSCOPE_API_KEY` (standard `sk-...`, console https://home.qwencloud.com/api-keys), placée dans le `.env` du projet (voir `.env`, placeholder uniquement).
