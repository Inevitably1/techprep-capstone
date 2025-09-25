package com.yanhuan.techprep.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.yanhuan.techprep.annotation.AuthCheck;
import com.yanhuan.techprep.common.BaseResponse;
import com.yanhuan.techprep.common.DeleteRequest;
import com.yanhuan.techprep.common.ErrorCode;
import com.yanhuan.techprep.common.PageRequest;
import com.yanhuan.techprep.common.ResultUtils;
import com.yanhuan.techprep.constant.UserConstant;
import com.yanhuan.techprep.exception.BusinessException;
import com.yanhuan.techprep.exception.ThrowUtils;
import com.yanhuan.techprep.model.entity.User;
import com.yanhuan.techprep.service.BaseService;
import com.yanhuan.techprep.service.UserService;
import com.yanhuan.techprep.utils.EntityUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import javax.servlet.http.HttpServletRequest;

/**
 * Base controller class providing common CRUD operations
 *
 * @param <T>        Entity type
 * @param <AddReq>   Add request type
 * @param <UpdateReq> Update request type
 * @param <EditReq>  Edit request type
 * @param <QueryReq> Query request type extending PageRequest
 * @param <VO>       View object type
 * @param <S>        Service type extending BaseService
 */
@Slf4j
public abstract class BaseController<T, AddReq, UpdateReq, EditReq, QueryReq extends PageRequest, VO, S extends BaseService<T, QueryReq, VO>> {

    @Resource
    protected UserService userService;

    /**
     * Get service instance - must be implemented by subclasses
     *
     * @return service instance
     */
    protected abstract S getService();

    /**
     * Get entity class - must be implemented by subclasses
     *
     * @return entity class
     */
    protected abstract Class<T> getEntityClass();

    /**
     * Convert add request to entity
     * Subclasses can override this method for custom conversion logic (e.g., handling tags)
     *
     * @param addRequest add request
     * @return entity
     */
    protected T convertAddRequest(AddReq addRequest) {
        try {
            T entity = getEntityClass().getDeclaredConstructor().newInstance();
            BeanUtils.copyProperties(addRequest, entity);
            return entity;
        } catch (Exception e) {
            log.error("Failed to convert add request to entity", e);
            throw new BusinessException(ErrorCode.SYSTEM_ERROR, "Object conversion failed");
        }
    }

    /**
     * Convert update request to entity
     * Subclasses can override this method for custom conversion logic
     *
     * @param updateRequest update request
     * @return entity
     */
    protected T convertUpdateRequest(UpdateReq updateRequest) {
        try {
            T entity = getEntityClass().getDeclaredConstructor().newInstance();
            BeanUtils.copyProperties(updateRequest, entity);
            return entity;
        } catch (Exception e) {
            log.error("Failed to convert update request to entity", e);
            throw new BusinessException(ErrorCode.SYSTEM_ERROR, "Object conversion failed");
        }
    }

    /**
     * Convert edit request to entity
     * Subclasses can override this method for custom conversion logic
     *
     * @param editRequest edit request
     * @return entity
     */
    protected T convertEditRequest(EditReq editRequest) {
        try {
            T entity = getEntityClass().getDeclaredConstructor().newInstance();
            BeanUtils.copyProperties(editRequest, entity);
            return entity;
        } catch (Exception e) {
            log.error("Failed to convert edit request to entity", e);
            throw new BusinessException(ErrorCode.SYSTEM_ERROR, "Object conversion failed");
        }
    }

    /**
     * Get page size limit for pagination
     * Subclasses can override this method to set different limits
     *
     * @return page size limit
     */
    protected int getPageSizeLimit() {
        return 20;
    }

    /**
     * Validate page request parameters
     *
     * @param queryRequest query request
     */
    protected void validatePageRequest(QueryReq queryRequest) {
        ThrowUtils.throwIf(queryRequest == null, ErrorCode.PARAMS_ERROR);
        long size = queryRequest.getPageSize();
        ThrowUtils.throwIf(size > getPageSizeLimit(), ErrorCode.PARAMS_ERROR);
    }

    /**
     * Check if current user has permission to access/modify the entity
     *
     * @param entity      entity to check
     * @param currentUser current user
     * @param request     HTTP request
     * @return true if user has permission
     */
    protected boolean hasPermission(T entity, User currentUser, HttpServletRequest request) {
        Long entityUserId = EntityUtils.getUserId(entity);
        if (entityUserId != null && entityUserId.equals(currentUser.getId())) {
            return true;
        }
        return userService.isAdmin(request);
    }

    /**
     * Create entity (admin only by default)
     * Subclasses can override the annotation for different access control
     *
     * @param addRequest add request
     * @param request    HTTP request
     * @return entity ID
     */
    @PostMapping("/add")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Long> addEntity(@RequestBody AddReq addRequest, HttpServletRequest request) {
        ThrowUtils.throwIf(addRequest == null, ErrorCode.PARAMS_ERROR);

        // Convert request to entity (can be overridden by subclasses)
        T entity = convertAddRequest(addRequest);

        // Validate entity data
        getService().validateEntity(entity, true);

        // Set creator information
        User loginUser = userService.getLoginUser(request);
        EntityUtils.setUserId(entity, loginUser.getId());

        // Save to database
        boolean result = getService().save(entity);
        ThrowUtils.throwIf(!result, ErrorCode.OPERATION_ERROR);

        // Return entity ID
        Long newEntityId = EntityUtils.getId(entity);
        return ResultUtils.success(newEntityId);
    }

    /**
     * Delete entity
     * Permission is checked at runtime - subclasses can add @AuthCheck for additional protection
     *
     * @param deleteRequest delete request
     * @param request       HTTP request
     * @return success status
     */
    @PostMapping("/delete")
    public BaseResponse<Boolean> deleteEntity(@RequestBody DeleteRequest deleteRequest, HttpServletRequest request) {
        if (deleteRequest == null || deleteRequest.getId() <= 0) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }

        User currentUser = userService.getLoginUser(request);
        long id = deleteRequest.getId();

        // Check if entity exists
        T entity = getService().getById(id);
        ThrowUtils.throwIf(entity == null, ErrorCode.NOT_FOUND_ERROR);

        // Check permissions: only creator or admin can delete
        if (!hasPermission(entity, currentUser, request)) {
            throw new BusinessException(ErrorCode.NO_AUTH_ERROR);
        }

        // Delete entity
        boolean result = getService().removeById(id);
        ThrowUtils.throwIf(!result, ErrorCode.OPERATION_ERROR);

        return ResultUtils.success(true);
    }

    /**
     * Update entity (admin only by default)
     * Subclasses can override the annotation for different access control
     *
     * @param updateRequest update request
     * @return success status
     */
    @PostMapping("/update")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Boolean> updateEntity(@RequestBody UpdateReq updateRequest) {
        if (updateRequest == null) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }

        // Get and validate ID
        Long id = EntityUtils.getIdFromRequest(updateRequest);
        if (id == null || id <= 0) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }

        // Convert request to entity
        T entity = convertUpdateRequest(updateRequest);

        // Validate entity data
        getService().validateEntity(entity, false);

        // Check if entity exists
        T oldEntity = getService().getById(id);
        ThrowUtils.throwIf(oldEntity == null, ErrorCode.NOT_FOUND_ERROR);

        // Update entity
        boolean result = getService().updateById(entity);
        ThrowUtils.throwIf(!result, ErrorCode.OPERATION_ERROR);

        return ResultUtils.success(true);
    }

    /**
     * Edit entity (for users)
     * Permission is checked at runtime
     *
     * @param editRequest edit request
     * @param request     HTTP request
     * @return success status
     */
    @PostMapping("/edit")
    public BaseResponse<Boolean> editEntity(@RequestBody EditReq editRequest, HttpServletRequest request) {
        if (editRequest == null) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }

        // Get and validate ID
        Long id = EntityUtils.getIdFromRequest(editRequest);
        if (id == null || id <= 0) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }

        // Convert request to entity
        T entity = convertEditRequest(editRequest);

        // Validate entity data
        getService().validateEntity(entity, false);

        User loginUser = userService.getLoginUser(request);

        // Check if entity exists and validate permissions
        T oldEntity = getService().getById(id);
        ThrowUtils.throwIf(oldEntity == null, ErrorCode.NOT_FOUND_ERROR);

        // Check permissions: only creator or admin can edit
        if (!hasPermission(oldEntity, loginUser, request)) {
            throw new BusinessException(ErrorCode.NO_AUTH_ERROR);
        }

        // Update entity
        boolean result = getService().updateById(entity);
        ThrowUtils.throwIf(!result, ErrorCode.OPERATION_ERROR);

        return ResultUtils.success(true);
    }

    /**
     * Get entity VO by ID
     *
     * @param id      entity ID
     * @param request HTTP request
     * @return entity VO
     */
    @GetMapping("/get/vo")
    public BaseResponse<VO> getVOById(long id, HttpServletRequest request) {
        ThrowUtils.throwIf(id <= 0, ErrorCode.PARAMS_ERROR);

        // Query database
        T entity = getService().getById(id);
        ThrowUtils.throwIf(entity == null, ErrorCode.NOT_FOUND_ERROR);

        // Get VO
        VO vo = getService().getVO(entity, request);
        return ResultUtils.success(vo);
    }

    /**
     * Get entity list by page (admin only by default)
     * Subclasses can override the annotation for different access control
     *
     * @param queryRequest query request
     * @return entity page
     */
    @PostMapping("/list/page")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Page<T>> listByPage(@RequestBody QueryReq queryRequest) {
        validatePageRequest(queryRequest);

        // Query database
        Page<T> entityPage = getService().listByPage(queryRequest);
        return ResultUtils.success(entityPage);
    }

    /**
     * Get entity VO list by page
     *
     * @param queryRequest query request
     * @param request      HTTP request
     * @return entity VO page
     */
    @PostMapping("/list/page/vo")
    public BaseResponse<Page<VO>> listVOByPage(@RequestBody QueryReq queryRequest, HttpServletRequest request) {
        validatePageRequest(queryRequest);

        // Query database
        Page<T> entityPage = getService().listByPage(queryRequest);

        // Convert to VO page
        Page<VO> voPage = getService().getVOPage(entityPage, request);
        return ResultUtils.success(voPage);
    }

    /**
     * Get current user's entity VO list by page
     *
     * @param queryRequest query request
     * @param request      HTTP request
     * @return entity VO page
     */
    @PostMapping("/my/list/page/vo")
    public BaseResponse<Page<VO>> listMyVOByPage(@RequestBody QueryReq queryRequest, HttpServletRequest request) {
        validatePageRequest(queryRequest);

        // Set user ID filter
        User loginUser = userService.getLoginUser(request);
        EntityUtils.setUserIdToQuery(queryRequest, loginUser.getId());

        long[] paginationInfo = EntityUtils.getPaginationInfo(queryRequest);
        long current = paginationInfo[0];
        long size = paginationInfo[1];

        // Query database using service methods
        Page<T> entityPage = getService().page(new Page<>(current, size), getService().getQueryWrapper(queryRequest));

        // Convert to VO page
        Page<VO> voPage = getService().getVOPage(entityPage, request);
        return ResultUtils.success(voPage);
    }
}