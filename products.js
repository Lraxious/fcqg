// Product catalog - edit this file to add, remove, or update products
// Each product needs: id, name, description, basePrice, category, icon

// Packages - selecting these adds multiple items at once
var packages = [
    {
        id: "pkg-z06",
        name: "Z06 Door Access Package",
        items: ["z06", "em-lock", "lz-bracket", "power-supply", "break-glass", "square-push"]
    },
    {
        id: "pkg-x6",
        name: "X6 Door Access Package",
        items: ["x6", "em-lock", "lz-bracket", "power-supply", "break-glass", "square-push"]
    }
];

var products = [
    // ===== DOOR ACCESS DEVICES =====
    {
        id: "z06",
        name: "Z06",
        description: "RFID / PIN\n2,000 User\nNo Timekeeping Records",
        basePrice: 5600.00,
        category: "Door Access Devices",
        icon: "assets/icons/z06.png"
    },
    {
        id: "x6",
        name: "X6",
        description: "Fingerprint / RFID / PIN\n500 User\nNo Timekeeping Records",
        basePrice: 7600.00,
        category: "Door Access Devices",
        icon: "assets/icons/x6.png"
    },

    // ===== LOCKS & HARDWARE =====
    {
        id: "em-lock",
        name: "Electromagnetic Lock",
        description: "Holding Force 280kg / 600lbs\nInput DC 12V / 24V",
        basePrice: 4300.00,
        category: "Locks & Hardware",
        icon: "assets/icons/em-lock.png"
    },
    {
        id: "lz-bracket",
        name: "L&Z Bracket",
        description: "Bracket for the door and the electromagnetic lock",
        basePrice: 2200.00,
        category: "Locks & Hardware",
        icon: "assets/icons/lz-bracket.png"
    },
    {
        id: "u-bracket",
        name: "U Bracket",
        description: "For frameless glass doors",
        basePrice: 1200.00,
        category: "Locks & Hardware",
        icon: "assets/icons/u-bracket.png"
    },

    // ===== POWER =====
    {
        id: "power-supply",
        name: "Regulated Power Supply",
        description: "DC 12V 10A\nInput 100-265V AC 50/60HZ\nOutput +12V 10A MAX",
        basePrice: 2700.00,
        category: "Power",
        icon: "assets/icons/regulated-power-supply.png"
    },

    // ===== EXIT DEVICES =====
    {
        id: "break-glass",
        name: "Emergency Break Glass",
        description: "Recommended by the Bureau of Fire Protection",
        basePrice: 1100.00,
        category: "Exit Devices",
        icon: "assets/icons/emergency-break-glass.png"
    },
    {
        id: "square-push",
        name: "Square Push Button",
        description: "Square user exit button",
        basePrice: 800.00,
        category: "Exit Devices",
        icon: "assets/icons/square-push-button.png"
    },
    {
        id: "slim-push",
        name: "Slim Push Button",
        description: "Slim user exit button",
        basePrice: 800.00,
        category: "Exit Devices",
        icon: "assets/icons/slim-push-button.png"
    },
    {
        id: "touch-free",
        name: "Touch Free Exit",
        description: "Touchless device",
        basePrice: 1200.00,
        category: "Exit Devices",
        icon: "assets/icons/touch-free-exit.png"
    },
    {
        id: "key-switch",
        name: "Emergency Key Switch",
        description: "Recommended by the Bureau of Fire Protection",
        basePrice: 1300.00,
        category: "Exit Devices",
        icon: "assets/icons/emergency-key-switch.png"
    },

    // ===== ACCESSORIES =====
    {
        id: "wireless-remote",
        name: "Wireless Remote",
        description: "Wireless remote for receptions and general use",
        basePrice: 1500.00,
        category: "Accessories",
        icon: "assets/icons/wireless-remote.png"
    },
    {
        id: "rfid-card",
        name: "RFID Card",
        description: "Proximity Card 125khz",
        basePrice: 75.00,
        category: "Accessories",
        icon: "assets/icons/rfid-card.png"
    }
];
