#!/usr/bin/env python3
import os
import sys
import subprocess


def clear_screen():
    print("[2J[H", end="", flush=True)  # ANSI clear screen; no shell needed


def print_header():
    print("╔══════════════════════════════════════════════════════════════╗")
    print("║               FILMHUB NETWORK - CONTROL CENTER               ║")
    print("╚══════════════════════════════════════════════════════════════╝")


def run_script(script_name):
    if os.path.exists(script_name):
        print(f"\n[EXEC] Running {script_name}...")
        try:
            subprocess.run(["bash", script_name], check=True)
        except Exception as e:
            print(f"Error: {e}")
        input("\n[PRESS ENTER TO CONTINUE]")
    else:
        print(f"\n[ERROR] Script {script_name} not found.")
        input("\n[PRESS ENTER TO CONTINUE]")


def menu():
    while True:
        clear_screen()
        print_header()
        print("\n1. Start Production (start.sh)")
        print("2. Start Development (dev.sh)")
        print("3. Check Status (status.sh)")
        print("4. View Quickstart Guide")
        print("0. Back to Main Menu")

        choice = input("\nEnter choice: ")

        if choice == "1":
            run_script("start.sh")
        elif choice == "2":
            run_script("dev.sh")
        elif choice == "3":
            run_script("status.sh")
        elif choice == "4":
            if os.path.exists("QUICKSTART.md"):
                with open("QUICKSTART.md", "r") as f:
                    print(f.read())
            input("\n[PRESS ENTER TO CONTINUE]")
        elif choice == "0":
            sys.exit(0)


if __name__ == "__main__":
    menu()
