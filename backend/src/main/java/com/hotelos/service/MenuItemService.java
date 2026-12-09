
package com.hotelos.service;

import com.hotelos.dto.MenuItemRequest;
import com.hotelos.entity.MenuItem;
import com.hotelos.repository.MenuItemRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class MenuItemService {

    private final MenuItemRepository menuItemRepository;

    public MenuItemService(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    // Add a food item
    public MenuItem addMenuItem(MenuItemRequest request) {

        MenuItem item = new MenuItem();

        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory());
        item.setPrice(request.getPrice());
        item.setAvailable(request.isAvailable());

        return menuItemRepository.save(item);
    }

    // Get all food items
    @Transactional(readOnly = true)
    public List<MenuItem> getAllMenuItems() {
        return menuItemRepository.findAll();
    }

    // Get food item by ID
    @Transactional(readOnly = true)
    public MenuItem getMenuItemById(Long id) {

        return menuItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Menu item not found"));
    }

    // Update food item
    public MenuItem updateMenuItem(Long id, MenuItemRequest request) {

        MenuItem item = getMenuItemById(id);

        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory());
        item.setPrice(request.getPrice());
        item.setAvailable(request.isAvailable());

        return menuItemRepository.save(item);
    }

    // Delete food item
    public void deleteMenuItem(Long id) {

        MenuItem item = getMenuItemById(id);

        menuItemRepository.delete(item);
    }
}
