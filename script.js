const searchBtn = document.getElementById("search-btn");
const searchInput = document.getElementById("search-input");
const resultsDiv = document.getElementById("results");
const modal = document.getElementById("recipe-modal");
const modalContent = document.getElementById("recipe-details");
const closeModal = document.getElementById("close-modal");

// Search recipes
searchBtn.addEventListener("click", () => {
  const query = searchInput.value.trim();
  if (query === "") {
    alert("Please enter a recipe name!");
    return;
  }

  fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`)
    .then(res => res.json())
    .then(data => {
      resultsDiv.innerHTML = "";
      if (data.meals) {
        data.meals.forEach(meal => {
          resultsDiv.innerHTML += `
            <div class="card">
              <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
              <h3>${meal.strMeal}</h3>
              <button onclick="viewRecipe('${meal.idMeal}')">View Recipe</button>
            </div>
          `;
        });
      } else {
        resultsDiv.innerHTML = "<p>No recipes found. Try another search!</p>";
      }
    })
    .catch(err => console.error(err));
});

// View recipe details
function viewRecipe(id) {
fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`)
    .then(res => res.json())
    .then(data => {
        const meal = data.meals[0];
        // Build ingredients list with icons if available
        let ingredients = "";
        for (let i = 1; i <= 20; i++) {
            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];
            if (ingredient && ingredient.trim() !== "") {
                const iconUrl = ingredient
                    ? `https://www.themealdb.com/images/ingredients/${encodeURIComponent(ingredient)}-Small.png`
                    : "";
                ingredients += `
                    <li>
                        <img src="${iconUrl}" alt="${ingredient}" style="height:24px;vertical-align:middle;margin-right:8px;">
                        <strong>${ingredient}</strong> - ${measure}
                    </li>`;
            }
        }

        // YouTube video embed if available
        let videoEmbed = "";
        if (meal.strYoutube) {
            const videoId = meal.strYoutube.split("v=")[1];
            if (videoId) {
                videoEmbed = `
                    <h3>Video Tutorial</h3>
                    <iframe width="100%" height="315" src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe>
                `;
            }
        }

        // Tags
        let tags = "";
        if (meal.strTags) {
            tags = `
                <div class="tags">
                    ${meal.strTags.split(",").map(tag => `<span class="tag">${tag.trim()}</span>`).join(" ")}
                </div>
            `;
        }

        modalContent.innerHTML = `
            <h2>${meal.strMeal}</h2>
            ${tags}
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}" style="width:100%; border-radius:10px;">
            <h3>Ingredients</h3>
            <ul>${ingredients}</ul>
            <h3>Instructions</h3>
            <p>${meal.strInstructions}</p>
            ${videoEmbed}
            <p><strong>Category:</strong> ${meal.strCategory || "N/A"} | <strong>Area:</strong> ${meal.strArea || "N/A"}</p>
        `;

        modal.style.display = "block";
    })
    .catch(err => {
        modalContent.innerHTML = "<p>Failed to load recipe details. Please try again.</p>";
        modal.style.display = "block";
        console.error(err);
    });
}

// Close modal
closeModal.addEventListener("click", () => {
  modal.style.display = "none";
});

window.onclick = function(event) {
  if (event.target == modal) {
    modal.style.display = "none";
  }
}
