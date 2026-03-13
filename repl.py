import os

path = r"c:\01.Myuse\AI_Metro_Ticket\frontend\src\App.jsx"
with open(path, "r", encoding="utf-8") as f:
    data = f.read()

data = data.replace("rgba(15, 10, 31, 0.5)", "rgba(255, 255, 255, 0.5)")
data = data.replace("rgba(15, 10, 31, 0.8)", "rgba(255, 255, 255, 0.8)")
data = data.replace("color: '#f1f5f9'", "color: '#1e293b'")
data = data.replace("color: '#e2e8f0'", "color: '#334155'")
data = data.replace("color='white'", "color='#1e293b'")
data = data.replace("color: 'white'", "color: '#1e293b'")
data = data.replace("rgba(255,255,255,0.1)", "rgba(16,185,129,0.15)")
data = data.replace("rgba(255, 255, 255, 0.1)", "rgba(16,185,129,0.15)")

with open(path, "w", encoding="utf-8") as f:
    f.write(data)
