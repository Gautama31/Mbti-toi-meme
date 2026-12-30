#!/bin/bash
# Fabrique, contrôle, puis publie le site. Usage : bash src/publier.sh "message". Rien ne part si un contrôle échoue.
set -e
cd "$(dirname "$0")/.."; J=$(mktemp)
[ -n "$SANS_FABRIQUER" ] || { python3 src/construire.py; python3 src/traduire.py | grep -v " : 0" || true; python3 src/referencement.py; }
[ -n "$SANS_CONTROLE" ] || { python3 src/tests/recette.py > $J 2>&1 || { grep ÉCHEC $J | head -20; tail -5 $J; echo "NON PUBLIÉ"; exit 1; }; tail -1 $J; python3 src/tests/horsligne.py > $J 2>&1 || { grep ÉCHEC $J | head -20; tail -5 $J; echo "NON PUBLIÉ"; exit 1; }; tail -1 $J; }
find src -name __pycache__ -prune -exec rm -rf {} +
git add -A
# Intouchables : dossier personnel, preuve Google, domaine, automatismes.
if git diff --cached --name-only | grep -E '^(telephone-perdu|google[0-9a-f]+\.html|CNAME|\.nojekyll|\.github/)'; then echo "NON PUBLIÉ : fichier intouchable"; exit 1; fi
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "$1"
git -c user.name=Claude -c user.email=noreply@anthropic.com pull -q --rebase
git -c push.negotiate=true push 2>&1 | tail -1
H=$(git rev-parse HEAD); for i in $(seq 1 30); do R=$(gh api "repos/Gautama31/Mbti-toi-meme/actions/runs?head_sha=$H&per_page=1" --jq '.workflow_runs[0]|"\(.status) \(.conclusion)"' 2>&1); case "$R" in completed*) break;; esac; sleep 10; done; echo "$R"; git status -sb | head -2
