package com.yanhuan.techprep.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;

import javax.servlet.http.HttpServletRequest;

/**
 * Base service interface for common CRUD operations
 * Provides unified interface for entity operations while maintaining backward compatibility
 *
 * @param <T> Entity type
 * @param <QueryReq> Query request type
 * @param <VO> View object type
 */
public interface BaseService<T, QueryReq, VO> extends IService<T> {

    /**
     * Validate entity data
     *
     * @param entity entity to validate
     * @param add    true for creation validation, false for update validation
     */
    void validateEntity(T entity, boolean add);

    /**
     * Build query wrapper from request
     *
     * @param queryRequest query request object
     * @return query wrapper for database query
     */
    QueryWrapper<T> getQueryWrapper(QueryReq queryRequest);

    /**
     * Convert entity to view object
     *
     * @param entity  entity object
     * @param request HTTP request for context
     * @return view object
     */
    VO getVO(T entity, HttpServletRequest request);

    /**
     * Convert entity page to view object page
     *
     * @param entityPage entity page
     * @param request    HTTP request for context
     * @return view object page
     */
    Page<VO> getVOPage(Page<T> entityPage, HttpServletRequest request);

    /**
     * Get entity page by query request
     *
     * @param queryRequest query request
     * @return entity page
     */
    Page<T> listByPage(QueryReq queryRequest);
}