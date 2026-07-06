const cl = console.log;

const spinner = document.getElementById('spinner');
const productContainer = document.getElementById('productContainer');
const productForm = document.getElementById('productForm');
const titleControl = document.getElementById('title');
const priceControl = document.getElementById('price');
const brandControl = document.getElementById('brand');
const userIdControl = document.getElementById('userId');
const addProductBtn = document.getElementById('addProductBtn');
const updateProductBtn = document.getElementById('updateProductBtn');
const rightAddProductBtn = document.getElementById('rightAddProductBtn');
const formTitle = document.getElementById('formTitle');

// थेट JSONPlaceholder चा URL, ज्यामुळे सर्व ५०० कमेंट्स मिळतील
const PRODUCT_URL = `https://jsonplaceholder.typicode.com/comments`;

let productArr = [];

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 2000,
        showConfirmButton: false
    });
}

function tooltip() {
    $(function () {
        $('[data-toggle="tooltip"]').tooltip({ trigger: 'hover' });
    });
}

function fetchProducts() {
    spinner.classList.remove('d-none');
    fetch(PRODUCT_URL, {
        method: 'GET',
        headers: {
            "Content-Type": "application/json"
        }
    })
    .then((res) => res.json())
    .then((data) => {
        if (data) {
            // JSONPlaceholder चा डेटा आपल्या UI नुसार मॅप केला (पूर्ण ५०० कमेंट्स)
            productArr = data.map(ele => {
                return {
                    id: ele.id,
                    title: ele.name,
                    price: ele.email,
                    brand: ele.body,
                    userId: String((ele.id % 10) || 10)
                };
            });
            createProducts(productArr);
        } else {
            productContainer.innerHTML = '';
        }
    })
    .catch((err) => {
        snackbar(err.message, 'error');
    })
    .finally(() => {
        spinner.classList.add('d-none');
    });
}

fetchProducts();

function createProducts(arr) {
    let result = ``;
    arr.forEach(ele => {
        result += `
            <div class="col-md-6 col-lg-4 my-3 animated-card" id="${ele.id}">
                <div class="card h-100 comment-card border-0 shadow-sm">
                    <div class="card-header bg-white border-bottom-0 pt-3" data-toggle="tooltip" data-placement="top" title="${ele.title}">
                        <div class="text-truncate">
                            <h2 class="h6 text-truncate mb-0 font-weight-bold text-dark">${ele.title}</h2>
                            <small class="text-primary font-weight-bold">${ele.price}</small>
                        </div>
                    </div>
                    <div class="card-body py-2">
                        <p class="card-text text-secondary mb-3 text-muted" style="min-height: 60px;">${ele.brand}</p>
                        <hr class="my-2">
                        <div style="font-size: 0.9rem;">
                            <span class="badge badge-secondary p-2">User ID: ${ele.userId}</span>
                        </div>
                    </div>
                    <div class="card-footer d-flex justify-content-between bg-light border-top-0 pb-3">
                        <button class="btn btn-sm btn-success px-4 shadow-sm" onclick="onEdit('${ele.id}')"><i class="fas fa-edit mr-1"></i>Edit</button>
                        <button class="btn btn-sm btn-danger px-4 shadow-sm" onclick="onRemove('${ele.id}')"><i class="fas fa-trash-alt mr-1"></i>Remove</button>
                    </div>
                </div>
            </div>`;
    });
    productContainer.innerHTML = result;
    tooltip();
}

function onsubmithandl(ele) {
    ele.preventDefault();
    spinner.classList.remove('d-none');

    let newProduct = {
        title: titleControl.value,
        price: priceControl.value,
        brand: brandControl.value,
        userId: userIdControl.value
    };

    fetch(PRODUCT_URL, {
        method: 'POST',
        body: JSON.stringify(newProduct),
        headers: {
            "Content-Type": "application/json"
        }
    })
    .then((res) => res.json())
    .then((data) => {
        newProduct.id = data.id; 
        createNewproduct(newProduct);
        $('#productModal').modal('hide');
    })
    .catch((err) => {
        snackbar(err.message, 'error');
    })
    .finally(() => {
        spinner.classList.add('d-none');
    });
}

function createNewproduct(res) {
    let div = document.createElement('div');
    div.className = `col-md-6 col-lg-4 my-3 animated-card`;
    div.id = res.id;

    div.innerHTML = `
        <div class="card h-100 comment-card border-0 shadow-sm">
            <div class="card-header bg-white border-bottom-0 pt-3" data-toggle="tooltip" data-placement="top" title="${res.title}">
                <div class="text-truncate">
                    <h2 class="h6 text-truncate mb-0 font-weight-bold text-dark">${res.title}</h2>
                    <small class="text-primary font-weight-bold">${res.price}</small>
                </div>
            </div>
            <div class="card-body py-2">
                <p class="card-text text-secondary mb-3 text-muted" style="min-height: 60px;">${res.brand}</p>
                <hr class="my-2">
                <div style="font-size: 0.9rem;">
                    <span class="badge badge-secondary p-2">User ID: ${res.userId}</span>
                </div>
            </div>
            <div class="card-footer d-flex justify-content-between bg-light border-top-0 pb-3">
                <button class="btn btn-sm btn-success px-4 shadow-sm" onclick="onEdit('${res.id}')"><i class="fas fa-edit mr-1"></i>Edit</button>
                <button class="btn btn-sm btn-danger px-4 shadow-sm" onclick="onRemove('${res.id}')"><i class="fas fa-trash-alt mr-1"></i>Remove</button>
            </div>
        </div>`;

    productContainer.prepend(div);
    productForm.reset();
    tooltip();
    snackbar(`The New Comment with Id ${res.id} Is Added Successfully!!`, 'success');
}

function onEdit(id) {
    spinner.classList.remove('d-none');
    let editId = id;
    localStorage.setItem('EditId', editId);

    let editURl = `${PRODUCT_URL}/${editId}`;

    fetch(editURl, {
        method: 'GET',
        headers: {
            "Content-Type": "application/json"
        }
    })
    .then((res) => res.json())
    .then((data) => {
        if (data) {
            let localData = productArr.find(x => x.id == editId);
            let formattedData = {
                title: data.name || localData?.title,
                price: data.email || localData?.price,
                brand: data.body || localData?.brand,
                userId: localData?.userId || "1"
            };
            PatchData(formattedData);
            $('#productModal').modal('show');
        } else {
            snackbar("Comment data not found!", "error");
        }
    })
    .catch((err) => {
        snackbar(err.message, 'error');
    })
    .finally(() => {
        spinner.classList.add('d-none');
    });
}

function PatchData(res) {
    titleControl.value = res.title || '';
    priceControl.value = res.price || '';
    brandControl.value = res.brand || '';
    userIdControl.value = res.userId || '';

    addProductBtn.classList.add('d-none');
    updateProductBtn.classList.remove('d-none');
    formTitle.innerText = "Update Comment";
}

function onupdatehandl() {
    spinner.classList.remove('d-none');
    let updateId = localStorage.getItem('EditId');
    let udpateUrl = `${PRODUCT_URL}/${updateId}`;

    let updateObj = {
        title: titleControl.value,
        price: priceControl.value,
        brand: brandControl.value,
        userId: userIdControl.value
    };

    fetch(udpateUrl, {
        method: 'PUT',
        body: JSON.stringify({
            id: updateId,
            name: updateObj.title,
            email: updateObj.price,
            body: updateObj.brand,
            userId: updateObj.userId
        }),
        headers: {
            "Content-Type": "application/json"
        }
    })
    .then(() => {
        updateObj.id = updateId;
        UpdateonUI(updateObj);
        $('#productModal').modal('hide');
    })
    .catch((err) => {
        snackbar(err.message, 'error');
    })
    .finally(() => {
        spinner.classList.add('d-none');
    });
}

function UpdateonUI(res) {
    let div = document.getElementById(res.id);
    if (div) {
        div.innerHTML = `
            <div class="card h-100 comment-card border-0 shadow-sm">
                <div class="card-header bg-white border-bottom-0 pt-3" data-toggle="tooltip" data-placement="top" title="${res.title}">
                    <div class="text-truncate">
                        <h2 class="h6 text-truncate mb-0 font-weight-bold text-dark">${res.title}</h2>
                        <small class="text-primary font-weight-bold">${res.price}</small>
                    </div>
                </div>
                <div class="card-body py-2">
                    <p class="card-text text-secondary mb-3 text-muted" style="min-height: 60px;">${res.brand}</p>
                    <hr class="my-2">
                    <div style="font-size: 0.9rem;">
                        <span class="badge badge-secondary p-2">User ID: ${res.userId}</span>
                    </div>
                </div>
                <div class="card-footer d-flex justify-content-between bg-light border-top-0 pb-3">
                    <button class="btn btn-sm btn-success px-4 shadow-sm" onclick="onEdit('${res.id}')"><i class="fas fa-edit mr-1"></i>Edit</button>
                    <button class="btn btn-sm btn-danger px-4 shadow-sm" onclick="onRemove('${res.id}')"><i class="fas fa-trash-alt mr-1"></i>Remove</button>
                </div>
            </div>`;
        div.scrollIntoView({ behavior: 'smooth', block: 'center' });
        div.classList.add('highlight');
        setTimeout(() => div.classList.remove('highlight'), 4000);
    }

    addProductBtn.classList.remove('d-none');
    updateProductBtn.classList.add('d-none');
    formTitle.innerText = "Comment Form";
    tooltip();
    productForm.reset();
    snackbar(`The Comment With Id ${res.id} Is Updated Successfully!!`, 'success');
}

function onRemove(id) {
    let removeId = id;
    localStorage.setItem('RemoveId', removeId);
    
    Swal.fire({
        title: `Are You Sure You Want To Remove Comment With Id ${id} ?`,
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    })
    .then((result) => {
        if (result.isConfirmed) {
            spinner.classList.remove('d-none');
            let removeURL = `${PRODUCT_URL}/${removeId}`;

            fetch(removeURL, {
                method: 'DELETE',
                headers: {
                    "Content-Type": 'application/json'
                }
            })
            .then(() => {
                let idFromStorage = localStorage.getItem('RemoveId');
                const targetElement = document.getElementById(idFromStorage);
                if (targetElement) {
                    targetElement.remove();
                }
                snackbar(`The Comment With Id ${idFromStorage} Is Removed !!`, 'success');
            })
            .catch((err) => {
                snackbar(err.message, 'error');
            })
            .finally(() => {
                spinner.classList.add('d-none');
            });
        }
    });
}

if (rightAddProductBtn) {
    rightAddProductBtn.addEventListener('click', () => {
        productForm.reset();
        addProductBtn.classList.remove('d-none');
        updateProductBtn.classList.add('d-none');
        formTitle.innerText = "Comment Form";
        $('#productModal').modal('show');
        setTimeout(() => titleControl.focus(), 500);
    });
}

productForm.addEventListener('submit', onsubmithandl);
updateProductBtn.addEventListener('click', onupdatehandl);