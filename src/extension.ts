import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

// Import play-sound package
const playSound = require('play-sound')({});

// Global variable to store the currently playing audio process
let currentAudioProcess: any = null;

export function activate(context: vscode.ExtensionContext) {
    // 1. Create Status Bar Item (Bottom Right)
    const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    statusBarItem.text = "$(play) Select OST";
    statusBarItem.tooltip = "Click to select or stop the music";
    statusBarItem.command = "ost.showMenu";
    statusBarItem.show();

    // 2. Register Menu Command
    let menuCommand = vscode.commands.registerCommand('ost.showMenu', async () => {
        // Prepare 3 main menu options
        const options = [
            "🛑 Stop Music", 
            "📂 Browse Local Files...",
            "🔗 Enter Path Manually"
        ];

        // Show UI Dropdown (Quick Pick)
        const choice = await vscode.window.showQuickPick(options, {
            placeHolder: 'Select where you want to play the music from...'
        });

        // If user presses Esc / Cancels
        if (!choice) return;

        // OPTION 1: Stop Music
        if (choice === "🛑 Stop Music") {
            stopAudio();
            return;
        }

        // OPTION 2: Open Native File Explorer
        if (choice === "📂 Browse Local Files...") {
            const fileUri = await vscode.window.showOpenDialog({
                canSelectMany: false,
                openLabel: 'Play This Song',
                filters: {
                    'Audio Files': ['mp3', 'wav', 'ogg'] // Only show audio files
                }
            });

            // If user successfully selects a file
            if (fileUri && fileUri[0]) {
                const filePath = fileUri[0].fsPath;
                const fileName = path.basename(filePath);
                playAudio(filePath, fileName);
            }
        }

        // OPTION 3: Enter Path Manually
        if (choice === "🔗 Enter Path Manually") {
            const inputPath = await vscode.window.showInputBox({
                prompt: "Enter the full path of the audio file (e.g., D:/Music/epic.mp3)",
                placeHolder: "C:/Users/Name/Downloads/song.mp3"
            });

            if (inputPath) {
                // Check if file actually exists before playing
                if (fs.existsSync(inputPath)) {
                    const fileName = path.basename(inputPath);
                    playAudio(inputPath, fileName);
                } else {
                    vscode.window.showErrorMessage("Oops, no file found at that path!");
                }
            }
        }
    });

    // Add to extension context subscriptions
    context.subscriptions.push(menuCommand, statusBarItem);
}

// Function to play audio
function playAudio(filePath: string, fileName: string) {
    stopAudio(); // Must stop previous song first

    vscode.window.showInformationMessage(`🎵 Now Playing: ${fileName}`);
    
    // Play song and store process in variable
    currentAudioProcess = playSound.play(filePath, (err: any) => {
        if (err && !err.killed) {
            console.error("Error:", err);
            vscode.window.showErrorMessage('Failed to play audio. Make sure the file is valid and not corrupted.');
        }
    });
}

// Function to stop audio
function stopAudio() {
    if (currentAudioProcess) {
        currentAudioProcess.kill(); // Force stop audio process
        currentAudioProcess = null;
        vscode.window.showInformationMessage('🛑 Music stopped.');
    }
}

// Ensure audio stops automatically if extension is deactivated
export function deactivate() {
    stopAudio();
}