// TheMealDB API

const API_URL = "https://www.themealdb.com/api/json/v1/1";

const recipeContainer = document.getElementById("recipeContainer");
const resultsTitle = document.getElementById("resultsTitle");

const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

const categoryCards = document.querySelectorAll(".category-card");
const showPopular = document.getElementById("showPopular");


// Fetch Recipes

async function fetchRecipes(url, title) {

    recipeContainer.innerHTML =
        '<p class="loading-text">Loading delicious recipes...</p>';

    resultsTitle.textContent = title;

    try {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        displayRecipes(data.meals);

    } catch (error) {

        recipeContainer.innerHTML =
            "<p>Unable to load recipes. Please check your internet connection.</p>";

        console.error("API Error:", error);

    }

}


// Display Recipes

function displayRecipes(meals) {

    recipeContainer.innerHTML = "";

    if (!meals || meals.length === 0) {

        recipeContainer.innerHTML =
            "<p>No recipes found. Try another search.</p>";

        return;

    }

    meals.slice(0, 9).forEach(meal => {

        const recipeCard = document.createElement("div");

        recipeCard.className = "recipe-card";

        const image = document.createElement("img");
        image.src = meal.strMealThumb;
        image.alt = meal.strMeal;
        image.loading = "lazy";

        const recipeInfo = document.createElement("div");
        recipeInfo.className = "recipe-info";

        const name = document.createElement("h3");
        name.textContent = meal.strMeal;

        const category = document.createElement("p");
        category.textContent =
            meal.strCategory || "Delicious Recipe";

        const button = document.createElement("button");
        button.className = "view-recipe";
        button.textContent = "View Recipe";

        button.addEventListener("click", () => {
            showRecipeDetails(meal.idMeal);
        });

        recipeInfo.append(name, category, button);

        recipeCard.append(image, recipeInfo);

        recipeContainer.appendChild(recipeCard);

    });

}


// Popular Recipes

function loadPopularRecipes() {

    fetchRecipes(
        `${API_URL}/search.php?s=chicken`,
        "Popular Recipes"
    );

}


// Search Recipes

function searchRecipes() {

    const searchValue = searchInput.value.trim();

    if (!searchValue) {

        alert("Please enter a recipe name!");

        return;

    }

    fetchRecipes(
        `${API_URL}/search.php?s=${encodeURIComponent(searchValue)}`,
        `Search Results: ${searchValue}`
    );

}

searchButton.addEventListener("click", searchRecipes);

searchInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        searchRecipes();
    }

});


// Category Filtering

categoryCards.forEach(card => {

    card.addEventListener("click", () => {

        const category = card.dataset.category;

        fetchRecipes(
            `${API_URL}/filter.php?c=${encodeURIComponent(category)}`,
            `${category} Recipes`
        );

        document.getElementById("explore").scrollIntoView({
            behavior: "smooth"
        });

    });

});


// Popular Recipes Button

showPopular.addEventListener("click", loadPopularRecipes);


// Recipe Details

async function showRecipeDetails(id) {

    try {

        const response = await fetch(
            `${API_URL}/lookup.php?i=${id}`
        );

        const data = await response.json();

        const meal = data.meals?.[0];

        if (!meal) {
            throw new Error("Recipe not found");
        }

        const ingredients = [];

        for (let i = 1; i <= 20; i++) {

            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];

            if (ingredient && ingredient.trim()) {

                ingredients.push(
                    `${measure || ""} ${ingredient}`.trim()
                );

            }

        }

        const details = window.open("", "_blank");

        if (!details) {
            alert("Please allow pop-ups to view recipe details.");
            return;
        }

        details.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>${meal.strMeal}</title>
                <meta name="viewport" content="width=device-width, initial-scale=1.0">

                <style>
                    body {
                        font-family: Arial, sans-serif;
                        background: #FFF9F2;
                        color: #354B36;
                        padding: 30px;
                        line-height: 1.7;
                    }

                    main {
                        max-width: 850px;
                        margin: auto;
                    }

                    img {
                        width: 100%;
                        max-height: 400px;
                        object-fit: cover;
                        border-radius: 18px;
                    }

                    h1 {
                        color: #354B36;
                    }

                    h2 {
                        margin-top: 30px;
                        color: #C87552;
                    }

                    li {
                        margin: 10px 0;
                    }
                </style>
            </head>

            <body>
                <main>

                    <h1>${meal.strMeal}</h1>

                    <img src="${meal.strMealThumb}" alt="${meal.strMeal}">

                    <p><strong>Category:</strong> ${meal.strCategory || "Not specified"}</p>

                    <p><strong>Cuisine:</strong> ${meal.strArea || "Not specified"}</p>

                    <h2>Ingredients</h2>

                    <ul>
                        ${ingredients.map(item => `<li>${item}</li>`).join("")}
                    </ul>

                    <h2>Cooking Instructions</h2>

                    <p>${meal.strInstructions || "Instructions unavailable."}</p>

                    ${meal.strYoutube ? `
                        <h2>Cooking Video</h2>
                        <a href="${meal.strYoutube}" target="_blank">
                            Watch on YouTube
                        </a>
                    ` : ""}

                </main>
            </body>
            </html>
        `);

        details.document.close();

    } catch (error) {

        console.error("Recipe details error:", error);

        alert("Unable to load recipe details. Please try again.");

    }

}


// Initial Load

loadPopularRecipes();