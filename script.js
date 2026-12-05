document.addEventListener('DOMContentLoaded', () => {
    // Custom Cursor tracking
    const cursor = document.getElementById('customCursor');
    if (cursor && matchMedia('(pointer:fine)').matches) {
        window.addEventListener('mousemove', e => {
            cursor.style.transform = `translate(${e.clientX - 5}px, ${e.clientY - 5}px) rotate(-10deg)`;
        });
    }

    // Stacked Dock Handler with Auto-Collapse
    function setupDock(dockId, panelId, closeId) {
        const dock = document.getElementById(dockId);
        const panel = document.getElementById(panelId);
        const closeBtn = document.getElementById(closeId);
        let leaveTimer;

        if (!dock || !panel) return;

        dock.addEventListener('pointerenter', () => {
            clearTimeout(leaveTimer);
            dock.classList.add('is-hover-expanded');
        });

        dock.addEventListener('pointerleave', () => {
            leaveTimer = setTimeout(() => {
                dock.classList.remove('is-hover-expanded');
                panel.classList.add('hidden');
            }, 2500);
        });

        dock.querySelector('.dock-handle').addEventListener('click', (e) => {
            e.stopPropagation();
            panel.classList.toggle('hidden');
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                panel.classList.add('hidden');
            });
        }
    }

    setupDock('dock-afterhours', 'panel-afterhours', 'close-afterhours');
    setupDock('dock-vault', 'panel-vault', 'close-vault');

    // Underground Terminal Commands
    const termInput = document.getElementById('term-input');
    const termOutput = document.getElementById('terminal-output');

    if (termInput && termOutput) {
        termInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const cmd = termInput.value.trim().toLowerCase();
                termInput.value = '';
                const line = document.createElement('p');
                line.className = 'term-line';

                if (cmd === 'help') {
                    line.textContent = 'Available commands: lore, afterhours, vault, clear';
                } else if (cmd === 'lore') {
                    line.textContent = 'unknown403 lore: building cool stuff instead of touching grass fr.';
                } else if (cmd === 'afterhours') {
                    line.textContent = 'navigating to afterhours audio realm...';
                    window.location.href = 'afterhours.html';
                } else if (cmd === 'vault') {
                    line.textContent = 'opening the vault digital journal...';
                    window.location.href = 'journal.html';
                } else if (cmd === 'clear') {
                    termOutput.innerHTML = '';
                    return;
                } else {
                    line.textContent = `command not found: ${cmd}. type 'help' for info.`;
                }
                termOutput.appendChild(line);
                termOutput.scrollTop = termOutput.scrollHeight;
            }
        });
    }
});
