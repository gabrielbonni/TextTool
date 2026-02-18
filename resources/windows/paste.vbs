Set WshShell = WScript.CreateObject("WScript.Shell")
WshShell.SendKeys "%{TAB}" ' Switch to previous window
WScript.Sleep 200        ' Wait for focus to settle
WshShell.SendKeys "^v"   ' Paste
