package com.yanhuan.techprep.model.dto.user;

import com.yanhuan.techprep.common.PageRequest;
import java.io.Serializable;
import lombok.Data;
import lombok.EqualsAndHashCode;

@EqualsAndHashCode(callSuper = true)
@Data
public class UserQueryRequest extends PageRequest implements Serializable {
    /**
     * id
     */
    private Long id;

    /**
     * Open platform id
     */
    private String unionId;

    /**
     * WeChat official account openId
     */
    private String mpOpenId;

    /**
     * User nickname
     */
    private String userName;

    /**
     * Profile
     */
    private String userProfile;

    /**
     * User role: user/admin/ban
     */
    private String userRole;

    private static final long serialVersionUID = 1L;
}