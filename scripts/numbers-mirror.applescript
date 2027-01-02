on run argv
  if (count of argv) is less than 2 or (count of argv) is greater than 3 then error "ContaMi requires a source and destination path"
  set sourcePath to item 1 of argv
  set destinationPath to item 2 of argv
  set verifyCopy to (count of argv) is 3
  set sourceFile to (POSIX file sourcePath) as alias
  set destinationFile to POSIX file destinationPath

  tell application id "com.apple.Numbers"
    set importedDocument to open sourceFile
    try
      save importedDocument in destinationFile
    on error errorMessage number errorNumber
      close importedDocument saving no
      error errorMessage number errorNumber
    end try
    close importedDocument saving no

    if verifyCopy then
      set savedDocument to open (destinationFile as alias)
      try
        set sheetNames to name of every sheet of savedDocument
      on error errorMessage number errorNumber
        close savedDocument saving no
        error errorMessage number errorNumber
      end try
      close savedDocument saving no
      if sheetNames does not contain "Overview" or sheetNames does not contain "Transactions" or sheetNames does not contain "Investment Detail History" or sheetNames does not contain "Investment History" or sheetNames does not contain "Vehicle History" then error "ContaMi could not verify the Numbers copy"
    end if
  end tell
end run
