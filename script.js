let totalBudget = 0;
let plannedItems = JSON.parse(localStorage.getItem('plannedItems')) || [];
let purchasedItems = JSON.parse(localStorage.getItem('purchasedItems')) || [];
let spent = 0; // Recalculated from purchases

// Calculate total budget
function calculateTotalBudget() {
    const scouts = parseInt(document.getElementById('scoutCount').value) || 0;
    const perScout = parseFloat(document.getElementById('budgetPerScout').value) || 0;
    const meals = parseInt(document.getElementById('mealCount').value) || 0;
    totalBudget = scouts * perScout * meals;
    document.getElementById('totalBudgetDisplay').textContent = `Total Budget: $${totalBudget.toFixed(2)}`;
    updateDisplay();
}

// Add planned ingredient
function addPlannedItem() {
    const name = document.getElementById('plannedName').value.trim();
    if (!name) return alert('Enter an ingredient name!');

    const item = { id: Date.now(), name, purchased: false };
    plannedItems.push(item);
    localStorage.setItem('plannedItems', JSON.stringify(plannedItems));
    document.getElementById('plannedName').value = '';
    
    updatePlannedDisplay();
}

// Update planned list display
function updatePlannedDisplay() {
    const list = document.getElementById('plannedList');
    list.innerHTML = plannedItems.map(item => 
        `<li>${item.name}  
            <button onclick="openPurchaseModal(${item.id})">Update Purchase</button>
            </li>`
    ).join('');
}

// Open modal for purchase update
function openPurchaseModal(id) {
    const item = plannedItems.find(i => i.id === id);
    if (!item) return;
    document.getElementById('modalTitle').textContent = `Update: ${item.name}`;
    document.getElementById('unitDisplay').textContent = item.plannedUnit ? `(${item.plannedUnit})` : '';
    document.getElementById('costPerUnit').value = '';
    document.getElementById('qtyBought').value = 1;
    document.getElementById('purchaseModal').style.display = 'block';
    window.currentItemId = id; // Temp store for save
}

// Remove Item

// Save purchase
function savePurchase() {
    const id = window.currentItemId;
    const item = plannedItems.find(i => i.id === id);
    if (!item) return;

    const costPerUnit = parseFloat(document.getElementById('costPerUnit').value) || 0;
    const qtyBought = parseInt(document.getElementById('qtyBought').value) || 0;
    if (costPerUnit <= 0 || qtyBought <= 0) return alert('Enter valid cost and quantity!');

    // Update or add to purchased
    const purchasedItem = purchasedItems.find(p => p.id === id);
    const lineTotal = costPerUnit * qtyBought;
    if (purchasedItem) {
        purchasedItem.costPerUnit = costPerUnit;
        purchasedItem.qtyBought = qtyBought;
        purchasedItem.lineTotal = lineTotal;
    } else {
        purchasedItems.push({ id, name: item.name, costPerUnit, qtyBought, lineTotal });
        item.purchased = true;
    }
    localStorage.setItem('purchasedItems', JSON.stringify(purchasedItems));
    localStorage.setItem('plannedItems', JSON.stringify(plannedItems));
    closeModal();
    updateDisplay();
}

// Close modal
function closeModal() {
    document.getElementById('purchaseModal').style.display = 'none';
}

// Update display (budget + purchased list)
function updateDisplay() {
    // Recalc spent
    spent = purchasedItems.reduce((sum, p) => sum + p.lineTotal, 0);
    const remaining = totalBudget - spent;
    document.getElementById('remainingBudget').textContent = `${remaining >= 0 ? 'Remaining' : 'Over Budget'}: $${Math.abs(remaining).toFixed(2)}`;
    document.getElementById('remainingBudget').className = remaining >= 0 ? '' : 'negative';
    document.getElementById('totalSpent').textContent = `Total Spent: $${spent.toFixed(2)}`;

    // Purchased list
    const list = document.getElementById('purchasedList');
    list.innerHTML = purchasedItems.map(item => 
        `<li>${item.name}: ${item.qtyBought} units @ $${item.costPerUnit.toFixed(2)}/unit = $${item.lineTotal.toFixed(2)}
            <button onclick="removePurchase(${item.id})">Remove</button>
        </li>`
    ).join('');

    updatePlannedDisplay();
}

// Remove purchase
function removePurchase(id) {
    if (confirm('Remove this purchase?')) {
        purchasedItems = purchasedItems.filter(p => p.id !== id);
        const plannedItem = plannedItems.find(i => i.id === id);
        if (plannedItem) plannedItem.purchased = false;
        localStorage.setItem('purchasedItems', JSON.stringify(purchasedItems));
        localStorage.setItem('plannedItems', JSON.stringify(plannedItems));
        updateDisplay();
    }
}

// Clear all
function clearAll() {
    if (confirm('Clear all plans and purchases?')) {
        plannedItems = [];
        purchasedItems = [];
        spent = 0;
        localStorage.removeItem('plannedItems');
        localStorage.removeItem('purchasedItems');
        updateDisplay();
    }
}

// Export to CSV
function exportList() {
    if (plannedItems.length === 0) return alert('No items to export!');
    let csv = 'Ingredient,Planned Qty,Unit,Purchased Qty,Cost per Unit,Line Total\n';
    plannedItems.forEach(item => {
        const purchase = purchasedItems.find(p => p.id === item.id);
        csv += `${item.name},${item.plannedQty},${item.plannedUnit || ''},${purchase ? purchase.qtyBought : 0},${purchase ? purchase.costPerUnit : 0},${purchase ? purchase.lineTotal : 0}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scout-shopping-summary.csv';
    a.click();
}

// Load on start
calculateTotalBudget();
updateDisplay();