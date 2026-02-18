import Cocoa
import Carbon

func main() {
    let kVK_Command = CGKeyCode(55)
    let kVK_ANSI_V = CGKeyCode(9)
    let kVK_Option = CGKeyCode(58)
    
    guard let source = CGEventSource(stateID: .combinedSessionState) else {
        exit(1)
    }
    
    let location = CGEventTapLocation.cghidEventTap
    
    let optUp = CGEvent(keyboardEventSource: source, virtualKey: kVK_Option, keyDown: false)
    optUp?.flags = []
    optUp?.post(tap: location)
    
    usleep(10000) 
    
    let cmdDown = CGEvent(keyboardEventSource: source, virtualKey: kVK_Command, keyDown: true)
    cmdDown?.flags = .maskCommand
    
    let vDown = CGEvent(keyboardEventSource: source, virtualKey: kVK_ANSI_V, keyDown: true)
    vDown?.flags = .maskCommand
    
    let vUp = CGEvent(keyboardEventSource: source, virtualKey: kVK_ANSI_V, keyDown: false)
    vUp?.flags = .maskCommand
    
    let cmdUp = CGEvent(keyboardEventSource: source, virtualKey: kVK_Command, keyDown: false)
    cmdUp?.flags = []
    
    cmdDown?.post(tap: location)
    vDown?.post(tap: location)
    vUp?.post(tap: location)
    cmdUp?.post(tap: location)
    
    print("Success: Cmd+V simulated")
}

main()
