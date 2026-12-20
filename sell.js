/*====================================================
  AUTODRIVE MOTORS
  SELL.JS
  Frontend vehicle listing functionality
=====================================================*/


/*====================================================
  1. GLOBAL VARIABLES
=====================================================*/

const sellForm = document.getElementById("sellCarForm");

const imageInput = document.getElementById("vehicleImages");

const imagePreview = document.getElementById("imagePreview");

const termsCheckbox = document.getElementById("agreeTerms");

const termsError = document.querySelector(".terms-error");

const termsSuccess = document.querySelector(".terms-success");

let uploadedImages = [];

let selectedPackage = {
    name: "Basic",
    price: 0
};


/*====================================================
  2. INITIALIZE SELL PAGE
=====================================================*/

document.addEventListener("DOMContentLoaded", () => {

    initializeImageUpload();

    initializePackageSelection();

    initializeTermsValidation();

    initializeFormValidation();

    initializeListingSummary();

    initializeNavigation();

});


/*====================================================
  3. IMAGE UPLOAD
=====================================================*/

function initializeImageUpload() {

    if (!imageInput) return;

    imageInput.addEventListener("change", handleImageUpload);

}


/*====================================================
  4. HANDLE IMAGE UPLOAD
=====================================================*/

function handleImageUpload(event) {

    const files = Array.from(event.target.files);

    if (!files.length) return;


    /*
      Limit the number of images.
    */

    if (uploadedImages.length + files.length > 10) {

        showToast(
            "You can upload a maximum of 10 images.",
            "error"
        );

        return;

    }


    files.forEach(file => {

        /*
          Make sure the file is actually an image.
        */

        if (!file.type.startsWith("image/")) {

            showToast(
                `${file.name} is not a valid image.`,
                "error"
            );

            return;

        }


        /*
          Limit individual image size to 5MB.
        */

        if (file.size > 5 * 1024 * 1024) {

            showToast(
                `${file.name} is larger than 5MB.`,
                "error"
            );

            return;

        }


        const reader = new FileReader();


        reader.onload = function(e) {

            uploadedImages.push({

                name: file.name,

                data: e.target.result

            });

            displayImagePreview();

            updateListingSummary();

        };


        reader.readAsDataURL(file);

    });

}


/*====================================================
  5. DISPLAY IMAGE PREVIEWS
=====================================================*/

function displayImagePreview() {

    if (!imagePreview) return;

    imagePreview.innerHTML = "";


    uploadedImages.forEach((image, index) => {

        const preview = document.createElement("div");

        preview.className = "image-preview-card";


        preview.innerHTML = `

            <img
                src="${image.data}"
                alt="Vehicle image ${index + 1}"
            >

            <button
                type="button"
                class="remove-image"
                data-index="${index}"
                aria-label="Remove image"
            >
                <i class="fa-solid fa-xmark"></i>
            </button>

            ${
                index === 0
                ?
                `<span class="main-image-label">
                    Main Image
                </span>`
                :
                ""
            }

        `;


        imagePreview.appendChild(preview);

    });


    /*
      Add remove-image functionality.
    */

    document
        .querySelectorAll(".remove-image")
        .forEach(button => {

            button.addEventListener(
                "click",
                function() {

                    const index =
                        Number(
                            this.dataset.index
                        );

                    uploadedImages.splice(
                        index,
                        1
                    );

                    displayImagePreview();

                    updateListingSummary();

                }
            );

        });

}


/*====================================================
  6. DRAG AND DROP IMAGE UPLOAD
=====================================================*/

const uploadArea =
    document.querySelector(".upload-area");


if (uploadArea) {

    uploadArea.addEventListener(
        "dragover",
        event => {

            event.preventDefault();

            uploadArea.classList.add(
                "dragging"
            );

        }
    );


    uploadArea.addEventListener(
        "dragleave",
        () => {

            uploadArea.classList.remove(
                "dragging"
            );

        }
    );


    uploadArea.addEventListener(
        "drop",
        event => {

            event.preventDefault();

            uploadArea.classList.remove(
                "dragging"
            );


            const files =
                Array.from(
                    event.dataTransfer.files
                );


            processDroppedImages(files);

        }
    );

}


/*====================================================
  7. PROCESS DRAGGED IMAGES
=====================================================*/

function processDroppedImages(files) {

    if (uploadedImages.length + files.length > 10) {

        showToast(
            "You can upload a maximum of 10 images.",
            "error"
        );

        return;

    }


    files.forEach(file => {

        if (!file.type.startsWith("image/")) {

            showToast(
                "Only image files are allowed.",
                "error"
            );

            return;

        }


        if (file.size > 5 * 1024 * 1024) {

            showToast(
                "Each image must be below 5MB.",
                "error"
            );

            return;

        }


        const reader =
            new FileReader();


        reader.onload = event => {

            uploadedImages.push({

                name: file.name,

                data: event.target.result

            });

            displayImagePreview();

            updateListingSummary();

        };


        reader.readAsDataURL(file);

    });

}


/*====================================================
  8. PACKAGE SELECTION
=====================================================*/

function initializePackageSelection() {

    const packageCards =
        document.querySelectorAll(
            ".package-card"
        );


    packageCards.forEach(card => {

        const button =
            card.querySelector(
                ".package-btn"
            );


        if (!button) return;


        button.addEventListener(
            "click",
            () => {

                /*
                  Remove previous selection.
                */

                packageCards.forEach(
                    item => {

                        item.classList.remove(
                            "selected"
                        );

                    }
                );


                /*
                  Select current package.
                */

                card.classList.add(
                    "selected"
                );


                const packageName =
                    card.querySelector(
                        ".package-name"
                    );


                const amount =
                    card.querySelector(
                        ".amount"
                    );


                selectedPackage = {

                    name:
                        packageName
                        ?
                        packageName.textContent.trim()
                        :
                        "Basic",

                    price:
                        amount
                        ?
                        Number(
                            amount.textContent
                            .replace(/,/g, "")
                        )
                        :
                        0

                };


                updateListingSummary();


                showToast(
                    `${selectedPackage.name} package selected.`,
                    "success"
                );

            }
        );

    });

}


/*====================================================
  9. TERMS VALIDATION
=====================================================*/

function initializeTermsValidation() {

    if (!termsCheckbox) return;


    termsCheckbox.addEventListener(
        "change",
        () => {

            if (termsCheckbox.checked) {

                if (termsError) {

                    termsError.classList.remove(
                        "show"
                    );

                }


                if (termsSuccess) {

                    termsSuccess.classList.add(
                        "show"
                    );

                }

            } else {

                if (termsSuccess) {

                    termsSuccess.classList.remove(
                        "show"
                    );

                }

            }

        }
    );

}


/*====================================================
  10. FORM VALIDATION
=====================================================*/

function initializeFormValidation() {

    if (!sellForm) return;


    sellForm.addEventListener(
        "submit",
        handleFormSubmit
    );

}


/*====================================================
  11. HANDLE FORM SUBMISSION
=====================================================*/

function handleFormSubmit(event) {

    event.preventDefault();


    /*
      Validate terms.
    */

    if (
        termsCheckbox &&
        !termsCheckbox.checked
    ) {

        if (termsError) {

            termsError.classList.add(
                "show"
            );

        }


        termsCheckbox.focus();


        showToast(
            "Please accept the Terms & Conditions.",
            "error"
        );

        return;

    }


    /*
      Validate required form fields.
    */

    if (!validateRequiredFields()) {

        showToast(
            "Please complete all required fields.",
            "error"
        );

        return;

    }


    /*
      Create vehicle listing.
    */

    const listing =
        createVehicleListing();


    /*
      Save listing locally.
    */

    saveVehicleListing(listing);


    /*
      Show success message.
    */

    showToast(
        "Your vehicle has been listed successfully!",
        "success"
    );


    /*
      Redirect to homepage after
      a short delay.
    */

    setTimeout(() => {

        window.location.href =
            "index.html";

    }, 1800);

}


/*====================================================
  12. VALIDATE REQUIRED FIELDS
=====================================================*/

function validateRequiredFields() {

    const requiredFields =
        sellForm.querySelectorAll(
            "[required]"
        );


    let valid = true;


    requiredFields.forEach(field => {

        if (!field.value.trim()) {

            field.classList.add(
                "input-error"
            );

            valid = false;

        } else {

            field.classList.remove(
                "input-error"
            );

        }

    });


    return valid;

}


/*====================================================
  13. CREATE VEHICLE LISTING
=====================================================*/

function createVehicleListing() {

    const getValue = id => {

        const element =
            document.getElementById(id);

        return element
            ?
            element.value.trim()
            :
            "";

    };


    const listing = {

        id: Date.now(),

        brand:
            getValue("carBrand"),

        model:
            getValue("carModel"),

        year:
            Number(
                getValue("carYear")
            ),

        price:
            Number(
                getValue("carPrice")
            ),

        mileage:
            getValue("carMileage"),

        transmission:
            getValue("transmission"),

        fuel:
            getValue("fuelType"),

        engine:
            getValue("engine"),

        color:
            getValue("carColor"),

        location:
            getValue("location"),

        seller:
            getValue("sellerName"),

        phone:
            getValue("sellerPhone"),

        email:
            getValue("sellerEmail"),

        description:
            getValue("vehicleDescription"),

        images:
            uploadedImages,

        image:
            uploadedImages.length > 0
            ?
            uploadedImages[0].data
            :
            "images/default-car.jpg",

        features:
            getSelectedFeatures(),

        package:
            selectedPackage.name,

        packagePrice:
            selectedPackage.price,

        createdAt:
            new Date().toISOString()

    };


    return listing;

}


/*====================================================
  14. GET SELECTED FEATURES
=====================================================*/

function getSelectedFeatures() {

    const selected = [];


    const checkboxes =
        document.querySelectorAll(
            'input[type="checkbox"][name="features"]:checked'
        );


    checkboxes.forEach(
        checkbox => {

            selected.push(
                checkbox.value
            );

        }
    );


    return selected;

}


/*====================================================
  15. SAVE VEHICLE LISTING
=====================================================*/

function saveVehicleListing(listing) {

    const existingListings =
        JSON.parse(
            localStorage.getItem(
                "autoDriveListings"
            )
        ) || [];


    existingListings.push(
        listing
    );


    localStorage.setItem(
        "autoDriveListings",
        JSON.stringify(
            existingListings
        )
    );

}


/*====================================================
  16. LISTING SUMMARY
=====================================================*/

function initializeListingSummary() {

    /*
      Listen for changes throughout
      the form.
    */

    if (!sellForm) return;


    sellForm.addEventListener(
        "input",
        updateListingSummary
    );


    sellForm.addEventListener(
        "change",
        updateListingSummary
    );


    updateListingSummary();

}


/*====================================================
  17. UPDATE SUMMARY
=====================================================*/

function updateListingSummary() {

    const summary =
        document.querySelector(
            ".summary-section"
        );


    if (!summary) return;


    const getValue = id => {

        const element =
            document.getElementById(id);

        return element
            ?
            element.value.trim()
            :
            "";

    };


    /*
      Vehicle information.
    */

    const brand =
        getValue("carBrand");

    const model =
        getValue("carModel");

    const year =
        getValue("carYear");

    const price =
        Number(
            getValue("carPrice")
        ) || 0;


    /*
      Update summary fields
      if they exist.
    */

    const summaryBrand =
        document.getElementById(
            "summaryBrand"
        );


    const summaryModel =
        document.getElementById(
            "summaryModel"
        );


    const summaryYear =
        document.getElementById(
            "summaryYear"
        );


    const summaryPrice =
        document.getElementById(
            "summaryPrice"
        );


    if (summaryBrand)
        summaryBrand.textContent =
            brand || "Not provided";


    if (summaryModel)
        summaryModel.textContent =
            model || "Not provided";


    if (summaryYear)
        summaryYear.textContent =
            year || "Not provided";


    if (summaryPrice)
        summaryPrice.textContent =
            formatCurrency(price);


    /*
      Package.
    */

    const summaryPackage =
        document.getElementById(
            "summaryPackage"
        );


    const summaryPackagePrice =
        document.getElementById(
            "summaryPackagePrice"
        );


    if (summaryPackage)
        summaryPackage.textContent =
            selectedPackage.name;


    if (summaryPackagePrice)
        summaryPackagePrice.textContent =
            formatCurrency(
                selectedPackage.price
            );


    /*
      Total.
    */

    const total =
        selectedPackage.price;


    const summaryTotal =
        document.getElementById(
            "summaryTotal"
        );


    if (summaryTotal)
        summaryTotal.textContent =
            formatCurrency(total);

}


/*====================================================
  18. CURRENCY FORMAT
=====================================================*/

function formatCurrency(amount) {

    return `₦${Number(amount).toLocaleString(
        "en-NG"
    )}`;

}


/*====================================================
  19. NAVIGATION
=====================================================*/

function initializeNavigation() {

    const menuButton =
        document.querySelector(
            ".hamburger"
        );


    const mobileMenu =
        document.querySelector(
            ".mobile-menu"
        );


    const overlay =
        document.querySelector(
            ".mobile-overlay"
        );


    if (!menuButton || !mobileMenu)
        return;


    menuButton.addEventListener(
        "click",
        () => {

            mobileMenu.classList.toggle(
                "active"
            );


            if (overlay) {

                overlay.classList.toggle(
                    "active"
                );

            }


            document.body.classList.toggle(
                "menu-open"
            );

        }
    );


    if (overlay) {

        overlay.addEventListener(
            "click",
            closeMobileMenu
        );

    }


    const mobileLinks =
        mobileMenu.querySelectorAll(
            "a"
        );


    mobileLinks.forEach(link => {

        link.addEventListener(
            "click",
            closeMobileMenu
        );

    });

}


/*====================================================
  20. CLOSE MOBILE MENU
=====================================================*/

function closeMobileMenu() {

    const mobileMenu =
        document.querySelector(
            ".mobile-menu"
        );


    const overlay =
        document.querySelector(
            ".mobile-overlay"
        );


    if (mobileMenu) {

        mobileMenu.classList.remove(
            "active"
        );

    }


    if (overlay) {

        overlay.classList.remove(
            "active"
        );

    }


    document.body.classList.remove(
        "menu-open"
    );

}


/*====================================================
  21. TOAST NOTIFICATION
=====================================================*/

function showToast(
    message,
    type = "success"
) {

    /*
      Remove an existing toast.
    */

    const existingToast =
        document.querySelector(
            ".sell-toast"
        );


    if (existingToast) {

        existingToast.remove();

    }


    const toast =
        document.createElement(
            "div"
        );


    toast.className =
        `sell-toast ${type}`;


    const icon =
        type === "success"
        ?
        "fa-circle-check"
        :
        "fa-circle-exclamation";


    toast.innerHTML = `

        <i class="fa-solid ${icon}"></i>

        <span>
            ${message}
        </span>

    `;


    document.body.appendChild(
        toast
    );


    setTimeout(() => {

        toast.classList.add(
            "show"
        );

    }, 50);


    setTimeout(() => {

        toast.classList.remove(
            "show"
        );


        setTimeout(() => {

            toast.remove();

        }, 300);

    }, 3000);

}


/*====================================================
  22. EDIT LISTING BUTTON
=====================================================*/

const editButton =
    document.querySelector(
        ".btn-edit"
    );


if (editButton) {

    editButton.addEventListener(
        "click",
        () => {

            window.scrollTo({

                top: 0,

                behavior: "smooth"

            });

        }
    );

}


/*====================================================
  23. PREVENT ENTER FROM
      ACCIDENTALLY SUBMITTING
=====================================================*/

if (sellForm) {

    sellForm.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Enter" &&
                event.target.tagName !== "TEXTAREA"
            ) {

                event.preventDefault();

            }

        }
    );

}


/*====================================================
  24. SAVE FORM PROGRESS
=====================================================*/

function saveFormProgress() {

    if (!sellForm) return;


    const formData = {};


    const fields =
        sellForm.querySelectorAll(
            "input, select, textarea"
        );


    fields.forEach(field => {

        if (!field.id) return;


        if (
            field.type === "checkbox"
        ) {

            formData[field.id] =
                field.checked;

        } else if (
            field.type !== "file"
        ) {

            formData[field.id] =
                field.value;

        }

    });


    localStorage.setItem(
        "autoDriveSellProgress",
        JSON.stringify(
            formData
        )
    );

}


/*====================================================
  25. RESTORE FORM PROGRESS
=====================================================*/

function restoreFormProgress() {

    if (!sellForm) return;


    const saved =
        JSON.parse(
            localStorage.getItem(
                "autoDriveSellProgress"
            )
        );


    if (!saved) return;


    Object.keys(saved).forEach(
        id => {

            const field =
                document.getElementById(
                    id
                );


            if (!field) return;


            if (
                field.type === "checkbox"
            ) {

                field.checked =
                    saved[id];

            } else {

                field.value =
                    saved[id];

            }

        }
    );


    updateListingSummary();

}


/*====================================================
  26. AUTO-SAVE FORM
=====================================================*/

if (sellForm) {

    sellForm.addEventListener(
        "input",
        saveFormProgress
    );


    sellForm.addEventListener(
        "change",
        saveFormProgress
    );

}


/*====================================================
  27. RESTORE SAVED FORM
=====================================================*/

document.addEventListener(
    "DOMContentLoaded",
    () => {

        restoreFormProgress();

    }
);