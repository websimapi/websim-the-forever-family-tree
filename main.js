import * as db from './database.js';
import * as tree from './tree.js';

const statusEl = document.getElementById('user-status');

async function main() {
    try {
        tree.init();

        statusEl.textContent = 'Fetching user info...';
        const currentUser = await window.websim.getCurrentUser();
        if (!currentUser || !currentUser.username) {
            statusEl.textContent = 'Could not get user info. You might be viewing in incognito.';
            return;
        }

        statusEl.textContent = `Welcome, ${currentUser.username}! Checking the tree...`;
        
        db.getTreeNodes(nodes => {
            // Render the tree with the latest data
            tree.buildTree(nodes);

            // Check if the current user is already in the tree
            const userNode = nodes.find(node => node.userId === currentUser.id);

            if (userNode) {
                statusEl.textContent = `Welcome back, ${currentUser.username}! You are on the tree.`;
                tree.highlightNode(userNode.id);
            } else {
                statusEl.textContent = 'You are new here! Adding you to the tree...';
                addCurrentUserToTree(nodes, currentUser);
            }
        });

    } catch (error) {
        console.error('Initialization failed:', error);
        statusEl.textContent = 'An error occurred. Please refresh the page.';
    }
}

async function addCurrentUserToTree(nodes, currentUser) {
    let parentId = null;

    if (nodes.length > 0) {
        // If there are other nodes, pick a random one as a parent
        const randomParent = nodes[Math.floor(Math.random() * nodes.length)];
        parentId = randomParent.id;
    } 
    // If there are no nodes, parentId remains null, making this user the root.

    await db.addNode(currentUser.username, currentUser.id, parentId);
    statusEl.textContent = 'You have been successfully added to the tree!';
}

main();

