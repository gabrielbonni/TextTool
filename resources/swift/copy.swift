import Cocoa
import Carbon

func main() {
    let kVK_Command = CGKeyCode(55)
    let kVK_ANSI_C = CGKeyCode(8)
    let kVK_Option = CGKeyCode(58)
    

    guard let source = CGEventSource(stateID: .combinedSessionState) else {
        print("Error: Could not create event source")
        exit(1)
    }
    
    let location = CGEventTapLocation.cghidEventTap
    

    let optUp = CGEvent(keyboardEventSource: source, virtualKey: kVK_Option, keyDown: false)
    optUp?.flags = [] 
    optUp?.post(tap: location)
    
    usleep(10000) 
    
    let cmdDown = CGEvent(keyboardEventSource: source, virtualKey: kVK_Command, keyDown: true)
    cmdDown?.flags = .maskCommand
    
    let cDown = CGEvent(keyboardEventSource: source, virtualKey: kVK_ANSI_C, keyDown: true)
    cDown?.flags = .maskCommand
    
    let cUp = CGEvent(keyboardEventSource: source, virtualKey: kVK_ANSI_C, keyDown: false)
    cUp?.flags = .maskCommand
    
    let cmdUp = CGEvent(keyboardEventSource: source, virtualKey: kVK_Command, keyDown: false)
    cmdUp?.flags = []
    
    cmdDown?.post(tap: location)
    cDown?.post(tap: location)
    cUp?.post(tap: location)
    cmdUp?.post(tap: location)
    
    print("Success: Cmd+C simulated")
}

main()
