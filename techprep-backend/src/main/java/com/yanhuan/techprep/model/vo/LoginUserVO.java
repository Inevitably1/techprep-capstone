package com.yanhuan.techprep.model.vo;

import java.io.Serializable;
import java.util.Date;
import lombok.Data;

@Data
public class LoginUserVO implements Serializable {

    /**
     * User id
     */
    private Long id;

    /**
     * User nickname
     */
    private String userName;

    /**
     * User avatar
     */
    private String userAvatar;

    /**
     * User profile
     */
    private String userProfile;

    /**
     * User role: user/admin/ban
     */
    private String userRole;

    /**
     * Create time
     */
    private Date createTime;

    /**
     * Update time
     */
    private Date updateTime;

    private static final long serialVersionUID = 1L;
}