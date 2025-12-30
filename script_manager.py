class ScriptManager:
    def __init__(self):
        self.scenes = []

    def add_scene(self, scene_heading, action, dialogue):
        self.scenes.append({
            "heading": scene_heading,
            "action": action,
            "dialogue": dialogue
        })

    def export_fountain(self, filename):
        with open(filename, 'w') as f:
            for scene in self.scenes:
                f.write(f"{scene['heading'].upper()}\n\n")
                f.write(f"{scene['action']}\n\n")
                for character, line in scene['dialogue'].items():
                    f.write(f"{character.upper()}\n{line}\n\n")
        print(f"Exported to {filename}")

def main():
    manager = ScriptManager()
    manager.add_scene(
        "INT. COFFEE SHOP - DAY",
        "ALICE sits at a table, typing furiously on her laptop. BOB enters.",
        {"BOB": "Hey, working hard?", "ALICE": "Always."}
    )
    
    manager.export_fountain("sample_script.fountain")

if __name__ == "__main__":
    main()
