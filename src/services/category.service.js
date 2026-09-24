import Category from "../models/category.model.js";

export const getCategories = async () => {
  return await Category.find().sort({ name: 1 });
};

export const createCategory = async (data) => {
  return await Category.create(data);
};

export const updateCategory = async (categoryId, data) => {
  const category = await Category.findByIdAndUpdate(categoryId, data, {
    new: true,
    runValidators: true,
  });

  if (!category) {
    throw new Error("Category not found");
  }

  return category;
};

export const deleteCategory = async (categoryId) => {
  const category = await Category.findByIdAndDelete(categoryId);

  if (!category) {
    throw new Error("Category not found");
  }
};