package com.yanhuan.techprep.common;

import com.yanhuan.techprep.constant.CommonConstant;
import lombok.Data;

@Data
public class PageRequest {

    /**
     * Current page number
     */
    private int current = 1;

    /**
     * Page size
     */
    private int pageSize = 10;

    /**
     * Sort field
     */
    private String sortField;

    /**
     * Sort order (default ascending)
     */
    private String sortOrder = CommonConstant.SORT_ORDER_ASC;
}
