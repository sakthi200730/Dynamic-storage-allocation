// ============================================================
// simulation.js – Memory Allocation Algorithms & Visualization
// ============================================================

/**
 * First Fit Algorithm
 * Allocate the first block big enough for the process.
 * Returns: array of result objects + steps log.
 */
function firstFit(blocks, processes) {
    const blocksCopy = blocks.slice();
    const allocated = new Array(blocksCopy.length).fill(-1); // which process in each block
    const procBlock = new Array(processes.length).fill(-1);   // which block for each process
    const steps = [];

    for (let i = 0; i < processes.length; i++) {
        steps.push({ proc: i + 1, msg: `Process P${i + 1} (size ${processes[i]}) → scanning from Block 1…` });
        let found = false;
        for (let j = 0; j < blocksCopy.length; j++) {
            if (blocksCopy[j] >= processes[i]) {
                procBlock[i] = j;
                allocated[j] = i;
                steps.push({ proc: i + 1, msg: `✅ Allocated to Block B${j + 1} (size ${blocks[j]}) — fits!`, ok: true });
                blocksCopy[j] -= processes[i]; // optional: track remaining
                found = true;
                break;
            } else {
                steps.push({ proc: i + 1, msg: `↪ Block B${j + 1} (size ${blocksCopy[j]}) is too small — skipping`, ok: false });
            }
        }
        if (!found) {
            steps.push({ proc: i + 1, msg: `❌ No suitable block found for P${i + 1}`, ok: false });
        }
    }
    return { procBlock, blocks, processes, steps };
}

/**
 * Best Fit Algorithm
 * Allocate the smallest block that still fits.
 */
function bestFit(blocks, processes) {
    const blocksCopy = blocks.slice();
    const allocated = new Array(blocksCopy.length).fill(-1);
    const procBlock = new Array(processes.length).fill(-1);
    const steps = [];

    for (let i = 0; i < processes.length; i++) {
        steps.push({ proc: i + 1, msg: `Process P${i + 1} (size ${processes[i]}) → scanning all blocks…` });
        let bestIdx = -1;
        let bestSize = Infinity;

        for (let j = 0; j < blocksCopy.length; j++) {
            if (blocksCopy[j] >= processes[i]) {
                if (blocksCopy[j] < bestSize) {
                    bestSize = blocksCopy[j];
                    bestIdx = j;
                }
                steps.push({ proc: i + 1, msg: `↪ Block B${j + 1} (size ${blocksCopy[j]}) is a candidate`, ok: true });
            } else {
                steps.push({ proc: i + 1, msg: `↪ Block B${j + 1} (size ${blocksCopy[j]}) too small — skipping`, ok: false });
            }
        }
        if (bestIdx !== -1) {
            procBlock[i] = bestIdx;
            allocated[bestIdx] = i;
            steps.push({ proc: i + 1, msg: `✅ Best match → Block B${bestIdx + 1} (size ${blocks[bestIdx]}) selected`, ok: true });
            blocksCopy[bestIdx] -= processes[i];
        } else {
            steps.push({ proc: i + 1, msg: `❌ No block can hold P${i + 1}`, ok: false });
        }
    }
    return { procBlock, blocks, processes, steps };
}

/**
 * Worst Fit Algorithm
 * Allocate the largest available block.
 */
function worstFit(blocks, processes) {
    const blocksCopy = blocks.slice();
    const allocated = new Array(blocksCopy.length).fill(-1);
    const procBlock = new Array(processes.length).fill(-1);
    const steps = [];

    for (let i = 0; i < processes.length; i++) {
        steps.push({ proc: i + 1, msg: `Process P${i + 1} (size ${processes[i]}) → scanning for largest block…` });
        let worstIdx = -1;
        let worstSize = -Infinity;

        for (let j = 0; j < blocksCopy.length; j++) {
            if (blocksCopy[j] >= processes[i]) {
                if (blocksCopy[j] > worstSize) {
                    worstSize = blocksCopy[j];
                    worstIdx = j;
                }
                steps.push({ proc: i + 1, msg: `↪ Block B${j + 1} (size ${blocksCopy[j]}) is a candidate`, ok: true });
            } else {
                steps.push({ proc: i + 1, msg: `↪ Block B${j + 1} (size ${blocksCopy[j]}) too small — skipping`, ok: false });
            }
        }
        if (worstIdx !== -1) {
            procBlock[i] = worstIdx;
            allocated[worstIdx] = i;
            steps.push({ proc: i + 1, msg: `✅ Largest match → Block B${worstIdx + 1} (size ${blocks[worstIdx]}) selected`, ok: true });
            blocksCopy[worstIdx] -= processes[i];
        } else {
            steps.push({ proc: i + 1, msg: `❌ No block can hold P${i + 1}`, ok: false });
        }
    }
    return { procBlock, blocks, processes, steps };
}

/**
 * Calculate fragmentation metrics
 */
function calcFragmentation(blocks, processes, procBlock) {
    let internalFrag = 0;
    const usedBlocks = new Set();

    for (let i = 0; i < processes.length; i++) {
        if (procBlock[i] !== -1) {
            const blockIdx = procBlock[i];
            internalFrag += blocks[blockIdx] - processes[i];
            usedBlocks.add(blockIdx);
        }
    }

    let externalFrag = 0;
    for (let j = 0; j < blocks.length; j++) {
        if (!usedBlocks.has(j)) {
            externalFrag += blocks[j];
        }
    }

    return { internalFrag, externalFrag };
}

/**
 * Render result table rows
 */
function buildRows(blocks, processes, procBlock) {
    return processes.map((pSize, i) => {
        const bIdx = procBlock[i];
        const allocated = bIdx !== -1;
        return {
            proc: i + 1,
            pSize,
            blockNum: allocated ? bIdx + 1 : '—',
            blockSize: allocated ? blocks[bIdx] : '—',
            internal: allocated ? blocks[bIdx] - pSize : 0,
            allocated
        };
    });
}
