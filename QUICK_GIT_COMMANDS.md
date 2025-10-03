# Quick Git Commands Reference

## 🚀 First Time Setup (Do Once)

### 1. Install Git
Download from: https://git-scm.com/download/win

### 2. Configure Git
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### 3. Initialize and Push
```bash
cd "/c/Users/miteskum/Social Media Growth SMB/smb-social-assistant"
git init
git add .
git commit -m "Initial commit: SMB Social Media Growth Assistant"
git remote add origin https://github.com/YOUR_USERNAME/smb-social-assistant.git
git branch -M main
git push -u origin main
```

## 📝 Daily Git Workflow

### After making changes to your code:

```bash
# Check what files changed
git status

# Add all changes
git add .

# Commit with a message
git commit -m "Describe what you changed"

# Push to GitHub
git push
```

## 🔍 Useful Commands

```bash
# See what changed
git status

# See commit history
git log --oneline

# See differences
git diff

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo changes to a file
git checkout -- filename.js
```

## 📋 Common Commit Messages

```bash
git commit -m "Add new feature: post scheduling"
git commit -m "Fix bug: analytics calculation error"
git commit -m "Update UI: improve dashboard layout"
git commit -m "Add documentation: API endpoints"
git commit -m "Refactor: optimize database queries"
```

## 🆘 If Something Goes Wrong

### Forgot to add files:
```bash
git add forgotten-file.js
git commit --amend --no-edit
```

### Wrong commit message:
```bash
git commit --amend -m "Correct message"
```

### Need to start over:
```bash
rm -rf .git
git init
# Then follow first time setup again
```

## ✅ Your Project is Ready!

Your SMB Social Media Growth Assistant includes:
- ✅ Complete source code
- ✅ Database schema
- ✅ API endpoints
- ✅ React components
- ✅ Test scripts
- ✅ Documentation
- ✅ Proper .gitignore

Just follow the steps in `GIT_SETUP_GUIDE.md` for detailed instructions!
