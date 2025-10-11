const room = new WebsimSocket();
const COLLECTION_NAME = 'tree_node_v1';

export function getTreeNodes(callback) {
    room.collection(COLLECTION_NAME).subscribe(nodes => {
        // The list is newest to oldest, but for a tree structure it's better to process chronologically.
        callback(nodes.slice().reverse());
    });
}

export async function addNode(username, userId, parentId) {
    try {
        const node = await room.collection(COLLECTION_NAME).create({
            username,
            userId,
            parentId,
        });
        return node;
    } catch (error) {
        console.error('Failed to add node:', error);
    }
}

