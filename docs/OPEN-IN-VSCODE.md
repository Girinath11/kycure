# Open and run KYCure in VS Code

1. Install [VS Code](https://code.visualstudio.com/) and [Node.js 20 or newer](https://nodejs.org/).
2. Unzip `kycure.zip`, then in VS Code choose **File → Open Folder…** and pick the `kycure` folder. Accept the recommended extensions.
3. Press **Ctrl+Shift+P → Tasks: Run Task** and run:
   1. **Install everything** (once)
   2. **Start KYCure** → open http://localhost:3000
4. Other tasks: **Run tests**, **Train NaamMatch**, and the three **Experiment** tasks that reproduce the numbers in the paper.

No database, no API keys and no environment variables are needed.

| Folder | What is inside |
| --- | --- |
| `core/src` | NaamMatch (`names.ts`), transliteration, document extraction, cross-check, status decoder, letters, neural network code |
| `core/src/data` | Synthetic name-pair generator used for training and testing |
| `core/experiments` | Evaluation scripts and saved results (`results/*.json`) |
| `web/app` | Pages: home, check, decode, about |
| `web/components`, `web/lib` | UI parts, on-device OCR, text in English / Tamil / Hindi |
