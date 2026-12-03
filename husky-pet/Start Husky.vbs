' Double-click to let your Husky out onto the desktop (no console window).
' Run "npm run build" once after changing any code.
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
here = fso.GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = here
shell.Run """" & here & "\node_modules\electron\dist\electron.exe"" .", 0, False
